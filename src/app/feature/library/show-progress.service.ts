import { computed, inject, Service, signal } from '@angular/core';
import { tmdbGet, tmdbLanguage } from '../tmdb/tmdb';
import { episodeKey, isoDay, LibraryItem, LibraryService } from './library.service';

interface TmdbEpisodeRef {
	season_number: number;
	episode_number: number;
	air_date?: string | null;
}

interface TmdbTv {
	status?: string;
	seasons?: { season_number: number; episode_count: number }[];
	last_episode_to_air?: TmdbEpisodeRef | null;
	next_episode_to_air?: TmdbEpisodeRef | null;
}

interface TmdbSeason {
	episodes?: { episode_number: number; name?: string; air_date?: string | null; runtime?: number | null }[];
}

export interface Episode {
	season: number;
	episode: number;
	name: string;
	/** `YYYY-MM-DD`, empty when TMDB has no date yet. */
	date: string;
	runtime: number | null;
}

/** What TMDB says about a show, without the user's progress. */
interface ShowInfo {
	status: string;
	seasons: { season: number; count: number }[];
	lastAired: { season: number; episode: number } | null;
	next: Episode | null;
	/** Episodes with air dates around now, for the calendar. */
	dated: Episode[];
}

export interface ShowProgress {
	item: LibraryItem;
	status: string;
	/** Episodes aired so far. */
	aired: number;
	watched: number;
	/** Aired and not watched. */
	left: number;
	/** The first aired episode not watched yet, or null when caught up. */
	nextToWatch: { season: number; episode: number } | null;
	/** The next episode that has not aired yet. */
	nextAiring: Episode | null;
}

export interface CalendarEntry extends Episode {
	item: LibraryItem;
	watched: boolean;
}

/** Shows requested at once, so a long list is loaded in batches. */
const BATCH = 6;
/** How long a show lookup is reused before TMDB is asked again. */
const CACHE_MS = 60 * 60 * 1000;

/**
 * Progress through the shows in the library: how many episodes aired, how many are watched, what to
 * watch next and when the next episode airs. TMDB gives the numbers; the watched episodes are the
 * user's (see LibraryService). Loaded for the calendar and the episode list on a show's page.
 */
@Service()
export class ShowProgressService {
	private readonly _library = inject(LibraryService);
	private readonly _info = signal<Readonly<Record<string, ShowInfo>>>({});
	private readonly _requests = new Map<string, Promise<void>>();
	private readonly _seasons = new Map<string, Promise<Episode[]>>();
	private _day = '';
	private _loadedAt = 0;

	private readonly _language = signal('en');
	readonly loading = signal(false);
	readonly failed = signal(false);

	readonly progress = computed<ShowProgress[]>(() => {
		const info = this._info();
		const language = this._language();

		return this._library
			.trackedShows()
			.map((item) => {
				const show = info[`${item.id}:${language}`];

				return show ? this._progressOf(item, show) : null;
			})
			.filter((value): value is ShowProgress => !!value);
	});

	readonly calendar = computed<CalendarEntry[]>(() => {
		const info = this._info();
		const language = this._language();
		const entries: CalendarEntry[] = [];

		for (const item of this._library.trackedShows()) {
			for (const episode of info[`${item.id}:${language}`]?.dated ?? []) {
				entries.push({ ...episode, item, watched: item.episodes.includes(episodeKey(episode.season, episode.episode)) });
			}
		}

		return entries.filter((entry) => entry.date).sort((a, b) => a.date.localeCompare(b.date));
	});

	/** Load what TMDB knows about the tracked shows; shows loaded recently for this language are skipped. */
	async load(language: string) {
		const shows = this._library.trackedShows();

		// New episodes air while the app stays open: lookups are reused for an hour, and not across midnight.
		const day = isoDay(new Date());

		if (day !== this._day || Date.now() - this._loadedAt > CACHE_MS) {
			this._requests.clear();
			this._seasons.clear();
			this._day = day;
			this._loadedAt = Date.now();
		}

		// Reads of the calendar and the list follow the language of the data they show.
		this._language.set(language);

		if (!shows.length) {
			return;
		}

		this.loading.set(true);
		this.failed.set(false);

		// One show that cannot be loaded must not hide the others: every batch runs, failures are counted.
		let failures = 0;

		for (let index = 0; index < shows.length; index += BATCH) {
			const results = await Promise.allSettled(shows.slice(index, index + BATCH).map((item) => this._show(item.id, language)));

			failures += results.filter((result) => result.status === 'rejected').length;
		}

		this.failed.set(failures > 0);
		this.loading.set(false);
	}

	/** The episodes of one season, in the app's language. */
	season(id: number, season: number, language: string): Promise<Episode[]> {
		const key = `${id}:${season}:${language}`;
		let request = this._seasons.get(key);

		if (!request) {
			request = tmdbGet<TmdbSeason>(`/tv/${id}/season/${season}`, { language: tmdbLanguage(language) }).then((data) =>
				(data.episodes ?? []).map((episode) => ({
					season,
					episode: episode.episode_number,
					name: episode.name ?? '',
					date: episode.air_date ?? '',
					runtime: episode.runtime ?? null,
				})),
			);
			request.catch(() => this._seasons.delete(key));
			this._seasons.set(key, request);
		}

		return request;
	}

	private _show(id: number, language: string): Promise<void> {
		const key = `${id}:${language}`;
		let request = this._requests.get(key);

		if (!request) {
			request = this._fetch(id, language);
			request.catch(() => this._requests.delete(key));
			this._requests.set(key, request);
		}

		return request;
	}

	private async _fetch(id: number, language: string) {
		const data = await tmdbGet<TmdbTv>(`/tv/${id}`, { language: tmdbLanguage(language) });
		const last = data.last_episode_to_air;
		const next = data.next_episode_to_air;
		// The seasons around now carry the air dates the calendar needs.
		const wanted = [...new Set([last?.season_number, next?.season_number].filter((value): value is number => !!value))];
		// A failed season fails the whole show, so it is not cached as loaded and the next load retries it.
		const dated = (await Promise.all(wanted.map((season) => this.season(id, season, language)))).flat();

		const info: ShowInfo = {
			status: data.status ?? '',
			seasons: (data.seasons ?? [])
				.filter((season) => season.season_number > 0)
				.map((season) => ({ season: season.season_number, count: season.episode_count })),
			lastAired: last ? { season: last.season_number, episode: last.episode_number } : null,
			next: next
				? { season: next.season_number, episode: next.episode_number, name: '', date: next.air_date ?? '', runtime: null }
				: null,
			dated,
		};

		this._info.update((current) => ({ ...current, [`${id}:${language}`]: info }));
	}

	private _progressOf(item: LibraryItem, show: ShowInfo): ShowProgress {
		const watched = new Set(item.episodes);
		let aired = 0;
		let nextToWatch: ShowProgress['nextToWatch'] = null;
		let seen = 0;

		for (const { season, count } of show.seasons) {
			const last = show.lastAired;
			const airedInSeason = !last || season > last.season ? 0 : season < last.season ? count : Math.min(count, last.episode);

			for (let episode = 1; episode <= airedInSeason; episode++) {
				aired++;

				if (watched.has(episodeKey(season, episode))) {
					seen++;
				} else if (!nextToWatch) {
					nextToWatch = { season, episode };
				}
			}
		}

		return {
			item,
			status: show.status,
			aired,
			watched: seen,
			left: aired - seen,
			nextToWatch,
			nextAiring: show.next,
		};
	}
}
