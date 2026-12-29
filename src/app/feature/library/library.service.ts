import { isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';

export type MediaType = 'movie' | 'tv';
export type LibraryStatus = 'want' | 'watched';
export type Reaction = 'like' | 'super';

/** What the library needs to know about a title to list it again later. */
export interface MovieRef {
	id: number;
	type: MediaType;
	title: string;
	poster?: string;
	year?: number | null;
}

export interface LibraryItem extends MovieRef {
	poster: string;
	year: number | null;
	status: LibraryStatus | null;
	reaction: Reaction | null;
	/** "Not interested": the title never shows up in suggestions. Exclusive with a status and a reaction. */
	hidden: boolean;
	/** Watched episodes of a show as `s{season}e{episode}`. */
	episodes: string[];
	updatedAt: number;
}

const STORAGE_KEY = 'movieton.library.v1';

/** Id of a library document, also the key in memory: `movie-157336` or `tv-1399`. */
export function libraryKey(ref: Pick<MovieRef, 'id' | 'type'>): string {
	return `${ref.type}-${ref.id}`;
}

/** A stored or synced item, checked field by field; null when it is not one. */
function parseItem(value: unknown): LibraryItem | null {
	const data = (value ?? {}) as Partial<LibraryItem>;

	if (typeof data.id !== 'number' || (data.type !== 'movie' && data.type !== 'tv')) {
		return null;
	}

	return {
		id: data.id,
		type: data.type,
		title: String(data.title ?? ''),
		poster: String(data.poster ?? ''),
		year: typeof data.year === 'number' ? data.year : null,
		status: data.status === 'want' || data.status === 'watched' ? data.status : null,
		reaction: data.reaction === 'like' || data.reaction === 'super' ? data.reaction : null,
		hidden: data.hidden === true,
		episodes: Array.isArray(data.episodes) ? data.episodes.filter((entry) => typeof entry === 'string') : [],
		updatedAt: Number(data.updatedAt) || 0,
	};
}

/** The most watched episodes kept for one title; the Firestore rule allows the same number, so it always syncs. */
export const MAX_EPISODES = 20000;

/** `YYYY-MM-DD` in the user's own time zone; the calendar and the episode lists share it. */
export function isoDay(date: Date): string {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function isEmpty(item: LibraryItem): boolean {
	return !item.status && !item.reaction && !item.hidden && !item.episodes.length;
}

export function episodeKey(season: number, episode: number): string {
	return `s${season}e${episode}`;
}

/**
 * The user's own library: what they want to watch, what they watched, how they reacted and which
 * episodes of a show they have seen. One place for For you, Shorts, Library, Search and the movie page.
 *
 * It is saved on the device first. Signed in with Google, it also syncs to `users/{uid}/library/{id}`
 * in Firestore, the newest change of each title wins, so a second device sees the same library.
 * Signing out clears the device copy so the next person on a shared device starts empty.
 *
 * A title with nothing left on it (no status, reaction or episodes) is kept as an empty entry with its
 * time, in memory and in Firestore, so a removal on one device wins over an older copy on another
 * instead of the older copy coming back.
 */
@Service()
export class LibraryService {
	private readonly _auth = inject(AuthService);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private readonly _items = signal<Readonly<Record<string, LibraryItem>>>({});
	private _syncedFor = '';
	private _wasSignedIn = false;
	/** Titles whose last write failed (offline, for example); sent again when the connection is back. */
	private readonly _pending = new Set<string>();
	private readonly _ready = signal(!this._auth.signedIn());

	/** False while the first pull after a Google sign-in is running; true for guests and once it ends. */
	readonly ready = this._ready.asReadonly();
	readonly items = this._items.asReadonly();
	/** Newest first. */
	readonly all = computed(() =>
		Object.values(this._items())
			.filter((item) => !isEmpty(item))
			.sort((a, b) => b.updatedAt - a.updatedAt),
	);
	/** Keys of the titles that are really in the library (removed ones do not count). */
	readonly owned = computed(() => new Set(this.all().map((item) => libraryKey(item))));
	readonly wantList = computed(() => this.all().filter((item) => item.status === 'want'));
	readonly watchedList = computed(() => this.all().filter((item) => item.status === 'watched'));
	readonly likedList = computed(() => this.all().filter((item) => item.reaction));
	/** Shows with a status or at least one watched episode, for the calendar. */
	readonly trackedShows = computed(() =>
		this.all().filter((item) => item.type === 'tv' && (item.status || item.episodes.length)),
	);

	constructor() {
		if (!this._isBrowser) {
			return;
		}

		this._items.set(this._read());
		addEventListener('online', () => void this._flush());

		// Keep the device copy current.
		effect(() => {
			const items = this._items();

			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
			} catch {
				// Storage full or blocked: the library still works for this visit.
			}
		});

		// Sync after Google sign-in, clear after sign-out.
		effect(() => {
			const user = this._auth.user();
			const signedIn = this._auth.signedIn();

			if (signedIn && user && this._syncedFor !== user.id) {
				this._syncedFor = user.id;
				this._ready.set(false);
				void this._pull(user.id)
					.catch(() => (this._syncedFor = ''))
					.finally(() => this._ready.set(true));
			}

			if (!signedIn && this._wasSignedIn) {
				this._syncedFor = '';
				this._items.set({});
				this._ready.set(true);
			}

			this._wasSignedIn = signedIn;
		});
	}

	item(ref: Pick<MovieRef, 'id' | 'type'>): LibraryItem | undefined {
		return this._items()[libraryKey(ref)];
	}

	/** Mark as want to watch or watched; choosing the current status again clears it. */
	toggleStatus(ref: MovieRef, status: LibraryStatus) {
		this._update(ref, (item) => {
			const next = item.status === status ? null : status;

			return { ...item, status: next, hidden: false, reaction: next === 'watched' ? item.reaction : null };
		});
	}

	/** React to a title; it counts as watched. Choosing the current reaction again clears it. */
	react(ref: MovieRef, reaction: Reaction) {
		this._update(ref, (item) => ({
			...item,
			status: 'watched',
			hidden: false,
			reaction: item.reaction === reaction ? null : reaction,
		}));
	}

	/** Not interested: drops the status and reaction and keeps the title out of suggestions; again undoes it. */
	toggleHidden(ref: MovieRef) {
		this._update(ref, (item) =>
			item.hidden ? { ...item, hidden: false } : { ...item, hidden: true, status: null, reaction: null },
		);
	}

	toggleEpisode(ref: MovieRef, season: number, episode: number) {
		const key = episodeKey(season, episode);

		this._update(ref, (item) => {
			if (item.episodes.includes(key)) {
				return { ...item, episodes: item.episodes.filter((value) => value !== key) };
			}

			// Past the cap the title could no longer sync, so nothing is added (and nothing is cut).
			return item.episodes.length >= MAX_EPISODES ? item : { ...item, episodes: [...item.episodes, key] };
		});
	}

	/** Mark every listed episode of a season as watched, or clear them. */
	setSeason(ref: MovieRef, season: number, episodes: readonly number[], watched: boolean) {
		const keys = new Set(episodes.map((episode) => episodeKey(season, episode)));

		this._update(ref, (item) => {
			if (!watched) {
				return { ...item, episodes: item.episodes.filter((value) => !keys.has(value)) };
			}

			const merged = [...new Set([...item.episodes, ...keys])];

			return merged.length > MAX_EPISODES ? item : { ...item, episodes: merged };
		});
	}

	private _update(ref: MovieRef, change: (item: LibraryItem) => LibraryItem) {
		const key = libraryKey(ref);
		const current = this._items()[key];
		const base: LibraryItem = current ?? {
			id: ref.id,
			type: ref.type,
			title: ref.title,
			poster: ref.poster ?? '',
			year: ref.year ?? null,
			status: null,
			reaction: null,
			hidden: false,
			episodes: [],
			updatedAt: 0,
		};
		// Keep the newest title and poster so the list stays readable in the app's language.
		const next = {
			...change({ ...base, title: ref.title || base.title, poster: ref.poster || base.poster, year: ref.year ?? base.year }),
			updatedAt: Date.now(),
		};

		// An emptied title stays as a dated entry, so the removal syncs.
		this._items.update((items) => ({ ...items, [key]: next }));
		void this._send(key);
	}

	/** Send the current version of a title; a failure keeps it queued for the next attempt. */
	private async _send(key: string) {
		const item = this._items()[key];

		if (!item) {
			return;
		}

		try {
			await this._push(key, item);

			// A newer change to this title may have been made meanwhile; it stays queued until it is sent.
			if (this._items()[key]?.updatedAt === item.updatedAt) {
				this._pending.delete(key);
			}
		} catch {
			this._pending.add(key);
		}
	}

	private async _flush() {
		await Promise.all([...this._pending].map((key) => this._send(key)));
	}

	private _read(): Record<string, LibraryItem> {
		try {
			const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
			const items: Record<string, LibraryItem> = {};

			for (const [key, value] of Object.entries(raw)) {
				const item = parseItem(value);

				if (item) {
					items[key] = item;
				}
			}

			return items;
		} catch {
			return {};
		}
	}

	private async _firestore() {
		const { app, user } = await this._auth.session();
		const firestore = await import('firebase/firestore');

		return { firestore, db: firestore.getFirestore(app), user };
	}

	/** Merge the saved library into this device: the newest change of each title wins. */
	private async _pull(uid: string) {
		const { firestore, db, user } = await this._firestore();

		if (user?.uid !== uid) {
			return;
		}

		const snapshot = await firestore.getDocs(firestore.collection(db, 'users', uid, 'library'));

		// The user may have signed out, or switched account, while the request was running.
		if (this._syncedFor !== uid || !this._auth.signedIn() || this._auth.user()?.id !== uid) {
			return;
		}

		const remote: Record<string, LibraryItem> = {};

		snapshot.forEach((doc) => {
			const item = parseItem(doc.data());

			if (item) {
				remote[doc.id] = item;
			}
		});

		const local = this._items();
		const merged: Record<string, LibraryItem> = { ...remote };

		// The newest change of each title wins, a removal included.
		for (const [key, item] of Object.entries(local)) {
			if (!remote[key] || item.updatedAt > remote[key].updatedAt) {
				merged[key] = item;
				this._pending.add(key);
			}
		}

		this._items.set(merged);
		// Local titles that are newer than the saved ones are sent now.
		void this._flush();
	}

	/**
	 * Write an item unless Firestore already holds a newer change of the same title (made on another
	 * device); then the newer one is taken over here instead. The check and the write are one transaction.
	 */
	private async _push(key: string, item: LibraryItem) {
		if (!this._auth.signedIn()) {
			return;
		}

		const { firestore, db, user } = await this._firestore();

		if (!user || user.isAnonymous) {
			return;
		}

		const ref = firestore.doc(db, 'users', user.uid, 'library', key);
		const newer = await firestore.runTransaction(db, async (transaction) => {
			const current = parseItem((await transaction.get(ref)).data());

			if (current && current.updatedAt > item.updatedAt) {
				return current;
			}

			transaction.set(ref, item);

			return null;
		});

		if (newer && this._auth.user()?.id === user.uid) {
			this._items.update((items) => (items[key] && items[key].updatedAt >= newer.updatedAt ? items : { ...items, [key]: newer }));
		}
	}
}
