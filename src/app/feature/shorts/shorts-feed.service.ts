import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { LibraryService } from '../library/library.service';
import { RecommendationsService } from '../recommendations/recommendations.service';
import { tmdbGet, tmdbLanguage } from '../tmdb/tmdb';

export interface ShortsItem {
	id: number;
	title: string;
	year: number | null;
	poster: string;
	overview: string;
	rating: number | null;
	/** YouTube video id of the trailer. */
	trailer: string;
}

interface TmdbVideos {
	results?: { key: string; site: string; type: string; official?: boolean; iso_639_1?: string }[];
}

const SEEN_KEY = 'movieton.shorts.seen.v1';
/** The most titles remembered as seen; the oldest are forgotten first. */
const SEEN_LIMIT = 3000;
/** How many trailers are looked up at once, and how far ahead of the viewer the feed is kept. */
const BATCH = 6;
const AHEAD = 4;

/**
 * The Shorts feed: trailers of the titles For you suggests (and then popular ones), with the ones
 * already in the library and the ones seen before left out. A title counts as seen once a trailer
 * has been on screen for a moment; that is kept on this device only. Only movies are used.
 */
@Service()
export class ShortsFeedService {
	private readonly _recommendations = inject(RecommendationsService);
	private readonly _library = inject(LibraryService);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private readonly _tried = new Set<number>();
	private readonly _seen = new Set<string>(this._readSeen());
	private _skip = new Set<string>();
	private _language = 'en';
	/** The run that is filling the feed right now (-1: none); a visit that starts over fills again. */
	private _filling = -1;
	private _run = 0;

	readonly items = signal<ShortsItem[]>([]);
	/** True until the first trailers are found, or it is clear there are none. */
	readonly loading = signal(true);
	/** The feed ran out of titles. */
	readonly done = signal(false);

	/** Start over for this visit: what was seen or is in the library stays out. */
	start(language: string) {
		this._run++;
		this._language = language;
		// An explicit retry also tries a failed popular request again.
		this._recommendations.clearPopularFailure();
		this._tried.clear();
		this._skip = new Set(this._library.owned());

		for (const key of this._seen) {
			this._skip.add(key);
		}

		this.items.set([]);
		this.done.set(false);
		this.loading.set(true);
		void this.fill(AHEAD + 1);
	}

	/** Keep at least `ahead` trailers after the one on screen. */
	ensure(index: number) {
		void this.fill(index + AHEAD + 1);
	}

	/** Remember a title was seen; the next visit leaves it out. */
	markSeen(id: number) {
		const key = `movie-${id}`;

		if (this._seen.has(key)) {
			return;
		}

		this._seen.add(key);

		// Oldest first: a Set keeps insertion order.
		while (this._seen.size > SEEN_LIMIT) {
			this._seen.delete(this._seen.values().next().value as string);
		}

		try {
			localStorage.setItem(SEEN_KEY, JSON.stringify([...this._seen]));
		} catch {
			// Storage full or blocked: it is only forgotten on the next visit.
		}
	}

	/** A trailer that cannot be played (not embeddable, removed) leaves the feed. */
	drop(id: number) {
		this.items.update((list) => list.filter((item) => item.id !== id));
	}

	private async fill(target: number) {
		const run = this._run;

		if (this._filling === run) {
			return;
		}

		this._filling = run;

		try {
			while (run === this._run && this.items().length < target) {
				const batch = this._candidates().slice(0, BATCH);

				if (!batch.length) {
					if (this._recommendations.popularHasMore() && !this._recommendations.popularFailed()) {
						await this._recommendations.loadPopular(this._language);

						continue;
					}

					this.done.set(true);
					break;
				}

				for (const candidate of batch) {
					this._tried.add(candidate.id);
				}

				const found = await Promise.all(batch.map((candidate) => this._trailer(candidate.id)));

				if (run !== this._run) {
					return;
				}

				const items = batch.flatMap((candidate, index) => {
					const trailer = found[index];

					return trailer ? [{ ...candidate, trailer }] : [];
				});

				this.items.update((list) => [...list, ...items]);
			}
		} finally {
			if (this._filling === run) {
				this._filling = -1;
			}

			if (run === this._run) {
				this.loading.set(false);
			}
		}
	}

	private _candidates() {
		const seen = new Set<number>();

		// The personal list and the popular titles can overlap; each movie is taken once.
		return [...this._recommendations.list(), ...this._recommendations.popular()]
			.filter((item) => {
				if (item.type !== 'movie' || seen.has(item.id) || this._tried.has(item.id) || this._skip.has(`movie-${item.id}`)) {
					return false;
				}

				seen.add(item.id);

				return true;
			})
			.map((item) => ({
				id: item.id,
				title: item.title,
				year: item.year,
				poster: item.poster,
				overview: item.overview,
				rating: item.rating,
			}));
	}

	/** The best YouTube trailer of a movie: an official trailer first, in the app's language when there is one. */
	private async _trailer(id: number): Promise<string | null> {
		const language = this._language === 'ua' ? 'uk' : 'en';

		try {
			const data = await tmdbGet<TmdbVideos>(`/movie/${id}/videos`, {
				language: tmdbLanguage(this._language),
				include_video_language: `${language},en`,
			});
			const rank = (video: NonNullable<TmdbVideos['results']>[number]) =>
				(video.type === 'Trailer' ? 0 : video.type === 'Teaser' ? 4 : 8) + (video.official ? 0 : 2) + (video.iso_639_1 === language ? 0 : 1);
			const best = (data.results ?? [])
				.filter((video) => video.site === 'YouTube' && ['Trailer', 'Teaser'].includes(video.type))
				.sort((a, b) => rank(a) - rank(b))[0];

			return best?.key ?? null;
		} catch {
			return null;
		}
	}

	private _readSeen(): string[] {
		if (!this._isBrowser) {
			return [];
		}

		try {
			const raw = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as unknown;

			return Array.isArray(raw) ? raw.filter((key): key is string => typeof key === 'string') : [];
		} catch {
			return [];
		}
	}
}
