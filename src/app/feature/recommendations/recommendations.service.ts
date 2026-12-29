import { computed, effect, inject, Service, signal, untracked } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { LibraryItem, LibraryService, MediaType } from '../library/library.service';
import { TMDB_IMAGES, tmdbGet, tmdbLanguage } from '../tmdb/tmdb';

/** Why a title is suggested; the page turns it into a sentence. */
export type RecommendationReason =
	| { kind: 'title'; title: string; how: 'loved' | 'liked' | 'watched' | 'want' }
	| { kind: 'person'; name: string; role: 'writer' | 'actor' | 'director' }
	| { kind: 'tags'; tags: string[] }
	| { kind: 'genres'; genres: string[] };

export interface Recommendation {
	id: number;
	type: MediaType;
	title: string;
	year: number | null;
	poster: string;
	overview: string;
	rating: number | null;
	score: number;
	reason: RecommendationReason | null;
}

interface TmdbResult {
	id: number;
	title?: string;
	name?: string;
	release_date?: string;
	first_air_date?: string;
	poster_path?: string | null;
	overview?: string;
	vote_average?: number;
	vote_count?: number;
}

interface TmdbSeed {
	recommendations?: { results?: TmdbResult[] };
	keywords?: { keywords?: { id: number; name: string }[]; results?: { id: number; name: string }[] };
	credits?: {
		crew?: { id: number; name: string; job?: string }[];
		cast?: { id: number; name: string; order?: number }[];
	};
	created_by?: { id: number; name: string }[];
	genres?: { id: number; name: string }[];
}

interface Signals {
	item: LibraryItem;
	weight: number;
	data: TmdbSeed;
}

type PersonRole = 'writer' | 'actor' | 'director';

/** Titles that shape the taste: the strongest ones, with recent ones counting more. */
const SEEDS = 12;
/** A title's weight halves for every this many days since the user last touched it, down to a floor. */
const HALF_LIFE_DAYS = 240;
const MIN_FRESHNESS = 0.35;
/** How much each kind of signal says about taste, from the most to the least. */
const SIGNAL = { title: 0.6, writer: 1, actor: 0.7, director: 0.4, tags: 0.3, genres: 0.15 } as const;
/** How many of each signal are followed up with a search of their own. */
const TOP_WRITERS = 3;
const TOP_ACTORS = 3;
const TOP_DIRECTORS = 2;
const TOP_TAGS = 3;
const TOP_GENRES = 2;
const CAST_DEPTH = 5;
/** How much each lookup contributes to the ranked list. */
const PER_LOOKUP = 20;
/** Cap on the personal list; the popular titles continue after it. */
const MAX_PERSONAL = 120;
/** Each earlier pick from the same source multiplies the next one's score by this. */
const SAME_SOURCE_DECAY = 0.82;

/** How much a title in the library says about taste: love counts most, a bare want to watch least. */
function weightOf(item: LibraryItem, now: number): number {
	const base = item.reaction === 'super' ? 3 : item.reaction === 'like' ? 2 : item.status === 'watched' ? 1 : 0.6;
	const days = Math.max(0, now - item.updatedAt) / 86_400_000;

	return base * Math.max(MIN_FRESHNESS, Math.pow(0.5, days / HALF_LIFE_DAYS));
}

/**
 * Suggestions from taste: the titles the user watched, liked or loved, and what TMDB knows about
 * them (similar titles, writers, actors, directors, tags and genres, in that order of importance).
 * The ranking is plain weighted counting in the browser; there is no model or extra service behind
 * it. Titles marked "not interested" (and everything already in the library) are left out. After
 * the personal list, `popular` continues with TMDB's most popular titles, page by page.
 */
@Service()
export class RecommendationsService {
	private readonly _library = inject(LibraryService);
	private readonly _auth = inject(AuthService);
	private readonly _seedData = new Map<string, Promise<TmdbSeed>>();
	private _lastSignature = '';
	/** Identifies the latest refresh; an older one that finishes later changes nothing. */
	private _run = 0;
	private _popularPage = 0;
	private _popularRun = 0;
	private _popularLanguage = '';
	/** The popular page being fetched, so a second caller waits for it instead of returning at once. */
	private _popularRequest: Promise<void> | null = null;

	readonly list = signal<Recommendation[]>([]);
	/** True while the first suggestions are loading. */
	readonly loading = signal(false);
	/** True when the list comes from the user's own library. */
	readonly personal = signal(false);
	/** Popular titles that follow the personal list. */
	readonly popular = signal<Recommendation[]>([]);
	readonly popularLoading = signal(false);
	readonly popularHasMore = signal(true);
	readonly popularFailed = signal(false);

	/**
	 * Only a Google account counts: a token refresh publishes a new user object with the same id, and a
	 * guest's anonymous sign-in finishing late must not throw away a refresh that is already running.
	 */
	private readonly _accountId = computed(() => (this._auth.signedIn() ? (this._auth.user()?.id ?? null) : null));

	constructor() {
		// Suggestions belong to one account: a different user (or none) starts from nothing.
		let account = this._accountId();

		effect(() => {
			const id = this._accountId();

			// The first run only reads the starting account; it must not cancel a refresh that has begun.
			if (id === account) {
				return;
			}

			account = id;
			untracked(() => {
				this._run++;
				this._lastSignature = '';
				this.list.set([]);
				this.personal.set(false);
				this.loading.set(false);
				this._resetPopular();
			});
		});
	}

	/** Rebuild the list when the library or the app language changed since the last call. */
	async refresh(language: string) {
		// Popular titles come in the app language too; a change drops them even if no page is asked for.
		this._syncPopularLanguage(language);
		const now = Date.now();
		const seeds = this._library
			.all()
			.filter((item) => item.status || item.reaction)
			.map((item) => ({ item, weight: weightOf(item, now) }))
			.sort((a, b) => b.weight - a.weight || b.item.updatedAt - a.item.updatedAt)
			.slice(0, SEEDS);
		// Titles already in the library (or hidden) are left out of the result, so they are part of what it depends on.
		const owned = [...this._library.owned()].sort().join(',');
		// The weight is rounded, so the slow drift of recency alone does not rebuild the list on every visit.
		const signature = `${language}|${seeds.map(({ item, weight }) => `${item.type}-${item.id}:${weight.toFixed(1)}`).join(',')}|${owned}`;

		if (signature === this._lastSignature) {
			return;
		}

		this._lastSignature = signature;
		const run = ++this._run;

		if (!seeds.length) {
			this.list.set([]);
			this.personal.set(false);
			// An earlier refresh may still be pending; it is no longer current and cannot clear this.
			this.loading.set(false);
			return;
		}

		this.loading.set(true);

		try {
			const loaded = await Promise.all(
				seeds.map(async ({ item, weight }) => ({ item, weight, data: await this._seed(item, language) })),
			);

			if (run !== this._run) {
				return;
			}

			const { list, incomplete } = await this._rank(loaded, language);

			if (run === this._run) {
				this.list.set(list);
				this.personal.set(list.length > 0);

				// A failed lookup keeps what was found but is tried again on the next visit.
				if (incomplete) {
					this._lastSignature = '';
				}
			}
		} catch {
			// TMDB unreachable: the popular titles still fill the list, and the next visit tries again.
			if (run === this._run) {
				this._lastSignature = '';
			}
		} finally {
			if (run === this._run) {
				this.loading.set(false);
			}
		}
	}

	/** Load the next page of popular titles (20), starting over when the app language changed. */
	async loadPopular(language: string) {
		this._syncPopularLanguage(language);

		if (this._popularRequest) {
			return this._popularRequest;
		}

		if (!this.popularHasMore()) {
			return;
		}

		const request = this._fetchPopular(language);
		this._popularRequest = request;

		try {
			await request;
		} finally {
			if (this._popularRequest === request) {
				this._popularRequest = null;
			}
		}
	}

	/** Start the popular titles over when the app language is not the one they were loaded in. */
	private _syncPopularLanguage(language: string) {
		if (this._popularLanguage !== language) {
			this._resetPopular();
			this._popularLanguage = language;
		}
	}

	/** Let the next `loadPopular` try again after a failed one (a "Try again" button). */
	clearPopularFailure() {
		this.popularFailed.set(false);
	}

	private async _fetchPopular(language: string) {
		const run = this._popularRun;
		this.popularLoading.set(true);
		this.popularFailed.set(false);

		try {
			const data = await tmdbGet<{ page: number; total_pages: number; results?: TmdbResult[] }>('/discover/movie', {
				language: tmdbLanguage(language),
				sort_by: 'popularity.desc',
				'vote_count.gte': '300',
				include_adult: 'false',
				page: String(this._popularPage + 1),
			});

			if (run !== this._popularRun) {
				return;
			}

			this._popularPage = data.page;
			this.popularHasMore.set(data.page < Math.min(data.total_pages, 25));
			const seen = new Set(this.popular().map((item) => item.id));
			const added = (data.results ?? [])
				.filter((result) => result.poster_path && !seen.has(result.id))
				.map((result) => this._toRecommendation(result, 'movie', 0, null));
			this.popular.update((list) => [...list, ...added]);
		} catch {
			if (run === this._popularRun) {
				this.popularFailed.set(true);
			}
		} finally {
			if (run === this._popularRun) {
				this.popularLoading.set(false);
			}
		}
	}

	private _resetPopular() {
		this._popularRun++;
		this._popularRequest = null;
		this._popularPage = 0;
		this._popularLanguage = '';
		this.popular.set([]);
		this.popularHasMore.set(true);
		this.popularLoading.set(false);
		this.popularFailed.set(false);
	}

	private _toRecommendation(result: TmdbResult, type: MediaType, score: number, reason: RecommendationReason | null): Recommendation {
		const date = (type === 'tv' ? result.first_air_date : result.release_date) ?? '';

		return {
			id: result.id,
			type,
			title: result.title ?? result.name ?? '',
			year: date ? Number(date.slice(0, 4)) || null : null,
			poster: result.poster_path ? `${TMDB_IMAGES}w185${result.poster_path}` : '',
			overview: result.overview ?? '',
			rating: result.vote_average ? Math.round(result.vote_average * 10) / 10 : null,
			score: score + (result.vote_average ?? 0) / 20,
			reason,
		};
	}

	/**
	 * Best score first, but every pick from the same source (one person, one seed title, the tags, the
	 * genres) makes the next one from it count a little less, so a single writer cannot fill the page.
	 */
	private _diversify(candidates: Recommendation[]): Recommendation[] {
		const sourceOf = (item: Recommendation) => {
			const reason = item.reason;

			return !reason ? '' : reason.kind === 'title' ? `t:${reason.title}` : reason.kind === 'person' ? `p:${reason.name}` : reason.kind;
		};
		const pool = [...candidates];
		const picked = new Map<string, number>();
		const out: Recommendation[] = [];

		while (pool.length && out.length < MAX_PERSONAL) {
			let best = 0;
			let bestScore = -Infinity;

			pool.forEach((item, index) => {
				const score = item.score * Math.pow(SAME_SOURCE_DECAY, picked.get(sourceOf(item)) ?? 0);

				if (score > bestScore) {
					best = index;
					bestScore = score;
				}
			});

			const [item] = pool.splice(best, 1);
			picked.set(sourceOf(item), (picked.get(sourceOf(item)) ?? 0) + 1);
			out.push(item);
		}

		return out;
	}

	private _seed(item: LibraryItem, language: string): Promise<TmdbSeed> {
		const key = `${item.type}-${item.id}:${language}`;
		let request = this._seedData.get(key);

		if (!request) {
			request = tmdbGet<TmdbSeed>(`/${item.type}/${item.id}`, {
				language: tmdbLanguage(language),
				append_to_response: 'keywords,credits,recommendations',
			});
			request.catch(() => this._seedData.delete(key));
			this._seedData.set(key, request);
		}

		return request;
	}

	private async _rank(seeds: Signals[], language: string): Promise<{ list: Recommendation[]; incomplete: boolean }> {
		let incomplete = false;
		const candidates = new Map<string, Recommendation>();
		/** The strongest single reason a title got; the one the row shows. */
		const strongest = new Map<string, number>();
		const owned = this._library.owned();

		const add = (result: TmdbResult, type: MediaType, score: number, reason: RecommendationReason) => {
			const key = `${type}-${result.id}`;

			if (owned.has(key) || !result.poster_path) {
				return;
			}

			const existing = candidates.get(key);

			if (existing) {
				if (score > (strongest.get(key) ?? 0)) {
					existing.reason = reason;
					strongest.set(key, score);
				}

				existing.score += score;
				return;
			}

			candidates.set(key, this._toRecommendation(result, type, score, reason));
			strongest.set(key, score);
		};

		const people = new Map<number, { name: string; role: PersonRole; weight: number }>();
		const tags = new Map<number, { name: string; weight: number }>();
		const genres = new Map<number, { name: string; weight: number }>();
		const note = (id: number, name: string, role: PersonRole, weight: number) => {
			const current = people.get(id);
			// Someone who is both a writer and an actor counts under the more important role.
			const keep = current && SIGNAL[current.role] >= SIGNAL[role] ? current.role : role;
			people.set(id, { name: current?.name ?? name, role: keep, weight: (current?.weight ?? 0) + weight * SIGNAL[role] });
		};

		for (const { item, weight, data } of seeds) {
			for (const result of data.recommendations?.results?.slice(0, 10) ?? []) {
				add(result, item.type, weight * SIGNAL.title, {
					kind: 'title',
					title: item.title,
					how: item.reaction === 'super' ? 'loved' : item.reaction === 'like' ? 'liked' : item.status === 'watched' ? 'watched' : 'want',
				});
			}

			for (const person of data.credits?.crew ?? []) {
				if (person.job === 'Director') {
					note(person.id, person.name, 'director', weight);
				} else if (['Screenplay', 'Writer', 'Story'].includes(person.job ?? '')) {
					note(person.id, person.name, 'writer', weight);
				}
			}

			for (const person of data.created_by ?? []) {
				note(person.id, person.name, 'writer', weight);
			}

			for (const person of data.credits?.cast ?? []) {
				if ((person.order ?? 99) < CAST_DEPTH) {
					note(person.id, person.name, 'actor', weight);
				}
			}

			for (const tag of data.keywords?.keywords ?? data.keywords?.results ?? []) {
				const current = tags.get(tag.id);
				tags.set(tag.id, { name: tag.name, weight: (current?.weight ?? 0) + weight });
			}

			// TMDB's movie and TV genre ids differ, so only movies speak for the genres.
			if (item.type === 'movie') {
				for (const genre of data.genres ?? []) {
					const current = genres.get(genre.id);
					genres.set(genre.id, { name: genre.name, weight: (current?.weight ?? 0) + weight });
				}
			}
		}

		const top = (role: PersonRole, count: number) =>
			[...people.entries()]
				.filter(([, person]) => person.role === role)
				.sort((a, b) => b[1].weight - a[1].weight)
				.slice(0, count);
		const topPeople = [...top('writer', TOP_WRITERS), ...top('actor', TOP_ACTORS), ...top('director', TOP_DIRECTORS)];
		// A tag shared by several liked titles says more than one a single title has.
		const topTags = [...tags.entries()].filter(([, tag]) => tag.weight >= 2).sort((a, b) => b[1].weight - a[1].weight).slice(0, TOP_TAGS);
		const topGenres = [...genres.entries()].sort((a, b) => b[1].weight - a[1].weight).slice(0, TOP_GENRES);
		const params = { language: tmdbLanguage(language), sort_by: 'vote_count.desc', 'vote_count.gte': '300', include_adult: 'false' };
		const discover = (extra: Record<string, string>) =>
			tmdbGet<{ results?: TmdbResult[] }>('/discover/movie', { ...params, ...extra }).then(
				(response) => response.results?.slice(0, PER_LOOKUP) ?? [],
				() => {
					incomplete = true;

					return [] as TmdbResult[];
				},
			);

		const [byPerson, byTags, byGenres] = await Promise.all([
			Promise.all(topPeople.map(([id]) => discover({ with_people: String(id) }))),
			topTags.length ? discover({ with_keywords: topTags.map(([id]) => id).join('|') }) : Promise.resolve([]),
			// The top genres together (AND), so the result fits the whole taste, not one genre.
			topGenres.length ? discover({ with_genres: topGenres.map(([id]) => id).join(',') }) : Promise.resolve([]),
		]);

		topPeople.forEach(([, person], index) => {
			for (const result of byPerson[index]) {
				add(result, 'movie', person.weight, { kind: 'person', name: person.name, role: person.role });
			}
		});

		const tagNames = topTags.map(([, tag]) => tag.name);
		const tagWeight = topTags.reduce((sum, [, tag]) => sum + tag.weight, 0) * SIGNAL.tags;

		for (const result of byTags) {
			add(result, 'movie', tagWeight, { kind: 'tags', tags: tagNames });
		}

		const genreNames = topGenres.map(([, genre]) => genre.name);
		const genreWeight = topGenres.reduce((sum, [, genre]) => sum + genre.weight, 0) * SIGNAL.genres;

		for (const result of byGenres) {
			add(result, 'movie', genreWeight, { kind: 'genres', genres: genreNames });
		}

		return { list: this._diversify([...candidates.values()]), incomplete };
	}
}
