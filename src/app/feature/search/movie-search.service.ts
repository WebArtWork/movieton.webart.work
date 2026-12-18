import { Service } from '@angular/core';
import { environment } from '../../../environments/environment';

const WYZIE = 'https://sub.wyzie.io';
const TMDB = 'https://api.themoviedb.org/3';
const TMDB_IMAGES = 'https://image.tmdb.org/t/p/w185';

/** One movie or episode that has the searched line in its subtitles. */
export interface MovieMatch {
	imdbId: string;
	title: string;
	year: number | null;
	season: number | null;
	episode: number | null;
	/** Where the line is said, in milliseconds from the start. */
	timeMs: number | null;
	/** The matching subtitle line, when Wyzie returns it. */
	line: string;
	context: string;
	/** 0 to 100 when Wyzie scores the match (identify), else null. */
	confidence: number | null;
	poster: string;
	overview: string;
	rating: number | null;
	/** TMDB id and type, for the movie page; 0 when TMDB has no match. */
	tmdbId: number;
	tmdbType: 'movie' | 'tv';
}

export type SearchFailure = 'no-key' | 'bad-key' | 'limit' | 'common' | 'network';

export class SearchError extends Error {
	constructor(readonly reason: SearchFailure) {
		super(reason);
	}
}

interface QuoteRow {
	imdbId: string;
	title: string;
	year?: number | null;
	season?: number | null;
	episode?: number | null;
	timeMs?: number | null;
	line?: string;
	context?: string;
}

interface IdentifyRow {
	imdbId: string;
	title: string;
	year?: number | null;
	season?: number | null;
	episode?: number | null;
	offsetMs?: number | null;
	confidence?: number;
}

interface TmdbFound {
	movie_results?: TmdbItem[];
	tv_results?: TmdbItem[];
	tv_episode_results?: { show_id: number }[];
}

interface TmdbItem {
	id: number;
	poster_path: string | null;
	overview: string;
	vote_average: number;
}

/**
 * Finds a movie from dialogue. Wyzie Subs looks the line up in its subtitle index
 * (`GET /quote` for one line, `POST /identify` for several), then TMDB adds a poster,
 * a short description and a rating. Both keys come from `environment` and run in the browser.
 */
@Service()
export class MovieSearchService {
	get ready(): boolean {
		return !!environment.wyzie.key;
	}

	/** One line goes to `/quote`; two or more lines (one per row) go to `/identify`. */
	async search(text: string): Promise<MovieMatch[]> {
		const key = environment.wyzie.key;

		if (!key) {
			throw new SearchError('no-key');
		}

		const lines = text
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter((line) => line.length >= 3)
			.slice(0, 20)
			.map((line) => line.slice(0, 200));

		const rows = lines.length > 1 ? await this._identify(lines, key) : await this._quote(lines[0] ?? text.trim(), key);

		return Promise.all(rows.map((row) => this._enrich(row)));
	}

	private async _quote(query: string, key: string): Promise<MovieMatch[]> {
		const params = new URLSearchParams({ q: query.slice(0, 200), limit: '8', key });

		const response = await this._request(`${WYZIE}/quote?${params}`);
		const rows = (await response.json()) as QuoteRow[];

		return (Array.isArray(rows) ? rows : []).map((row) => ({
			...this._blank(row),
			timeMs: row.timeMs ?? null,
			line: row.line ?? '',
			context: row.context ?? '',
		}));
	}

	private async _identify(lines: string[], key: string): Promise<MovieMatch[]> {
		const response = await this._request(`${WYZIE}/identify?key=${encodeURIComponent(key)}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ lines }),
		});
		const data = (await response.json()) as { candidates?: IdentifyRow[]; match?: IdentifyRow };
		const rows = data.candidates?.length ? data.candidates : data.match ? [data.match] : [];

		return rows.map((row) => ({
			...this._blank(row),
			timeMs: row.offsetMs ?? null,
			line: lines[0],
			context: '',
			confidence: row.confidence == null ? null : Math.round(row.confidence * 100),
		}));
	}

	/** A 404 means "nothing matched", which is an empty list rather than a failure. */
	private async _request(url: string, init?: RequestInit): Promise<Response> {
		let response: Response;

		try {
			response = await fetch(url, init);
		} catch {
			throw new SearchError('network');
		}

		if (response.status === 404) {
			return new Response('[]');
		}

		if (response.status === 401 || response.status === 403) {
			throw new SearchError('bad-key');
		}

		// Wyzie answers 400 when the words are in too many lines to search.
		if (response.status === 400) {
			throw new SearchError('common');
		}

		if (response.status === 402 || response.status === 429) {
			throw new SearchError('limit');
		}

		if (!response.ok) {
			throw new SearchError('network');
		}

		return response;
	}

	private _blank(row: QuoteRow | IdentifyRow): MovieMatch {
		return {
			imdbId: row.imdbId,
			title: row.title,
			year: row.year ?? null,
			season: row.season ?? null,
			episode: row.episode ?? null,
			timeMs: null,
			line: '',
			context: '',
			confidence: null,
			poster: '',
			overview: '',
			rating: null,
			tmdbId: 0,
			tmdbType: row.season == null ? 'movie' : 'tv',
		};
	}

	/** Adds the TMDB poster, overview and rating. Without a TMDB key the match is returned as it is. */
	private async _enrich(match: MovieMatch): Promise<MovieMatch> {
		const key = environment.tmdb.key;

		if (!key || !match.imdbId) {
			return match;
		}

		try {
			const bearer = key.length > 40;
			const url = `${TMDB}/find/${match.imdbId}?external_source=imdb_id${bearer ? '' : `&api_key=${key}`}`;
			const response = await fetch(url, bearer ? { headers: { Authorization: `Bearer ${key}` } } : undefined);

			if (!response.ok) {
				return match;
			}

			const found = (await response.json()) as TmdbFound;
			const movie = found.movie_results?.[0];
			// An episode hit is found under tv_episode_results; the show is what the page opens.
			const show = found.tv_results?.[0] ?? (found.tv_episode_results?.[0] && { id: found.tv_episode_results[0].show_id, poster_path: null, overview: '', vote_average: 0 });
			const item = movie ?? show;

			if (!item) {
				return match;
			}

			return {
				...match,
				poster: item.poster_path ? TMDB_IMAGES + item.poster_path : '',
				overview: item.overview,
				rating: item.vote_average ? Math.round(item.vote_average * 10) / 10 : null,
				tmdbId: item.id,
				tmdbType: movie ? 'movie' : 'tv',
			};
		} catch {
			return match;
		}
	}
}
