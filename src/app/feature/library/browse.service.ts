import { effect, inject, Service, signal, untracked } from '@angular/core';
import { LanguageService } from '@wawjs/ngx-translate';
import { TMDB_IMAGES, tmdbGet, tmdbLanguage } from '../tmdb/tmdb';

export interface BrowseGenre {
	id: number;
	name: string;
}

export interface BrowseMovie {
	id: number;
	title: string;
	year: number | null;
	overview: string;
	poster: string;
	genres: string;
	rating: number | null;
}

interface TmdbGenres {
	genres: BrowseGenre[];
}

interface TmdbDiscover {
	page: number;
	total_pages: number;
	results: {
		id: number;
		title: string;
		release_date?: string;
		overview?: string;
		poster_path?: string | null;
		genre_ids?: number[];
		vote_average?: number;
	}[];
}

/**
 * Browse by genre: TMDB's full movie genre list and its popular titles per genre, in the app
 * language. `failed` is set when TMDB cannot be reached; the page then falls back to its sample list.
 */
@Service()
export class BrowseService {
	private readonly _language = inject(LanguageService).language;

	readonly genres = signal<BrowseGenre[]>([]);
	readonly genreId = signal<number | null>(null);
	readonly movies = signal<BrowseMovie[]>([]);
	readonly loading = signal(false);
	readonly failed = signal(false);
	readonly hasMore = signal(false);

	private _page = 0;
	private _run = 0;
	private _started = false;

	constructor() {
		effect(() => {
			this._language();

			if (this._started) {
				untracked(() => void this._reset());
			}
		});
	}

	/** First call loads the genres and the first page; later calls do nothing. */
	start() {
		if (!this._started) {
			this._started = true;
			void this._reset();
		}
	}

	select(id: number | null) {
		if (id !== this.genreId()) {
			this.genreId.set(id);
			void this._reset(true);
		}
	}

	retry() {
		void this._reset(true);
	}

	more() {
		if (!this.loading() && this.hasMore()) {
			void this._load(false);
		}
	}

	private async _reset(keepGenres = false) {
		const run = ++this._run;
		this.movies.set([]);
		this.hasMore.set(false);
		this._page = 0;

		if (!keepGenres || !this.genres().length) {
			this.loading.set(true);
			this.failed.set(false);

			try {
				const data = await tmdbGet<TmdbGenres>('/genre/movie/list', { language: tmdbLanguage(this._language()) });

				if (run !== this._run) {
					return;
				}

				this.genres.set([...data.genres].sort((a, b) => a.name.localeCompare(b.name)));
			} catch {
				if (run === this._run) {
					this.loading.set(false);
					this.failed.set(true);
				}

				return;
			}
		}

		await this._load(true, run);
	}

	private async _load(first: boolean, run = this._run) {
		this.loading.set(true);
		this.failed.set(false);
		const genreId = this.genreId();
		const names = new Map(this.genres().map((genre) => [genre.id, genre.name]));
		const params: Record<string, string> = {
			language: tmdbLanguage(this._language()),
			sort_by: 'popularity.desc',
			'vote_count.gte': '300',
			include_adult: 'false',
			page: String(this._page + 1),
		};

		if (genreId !== null) {
			params['with_genres'] = String(genreId);
		}

		try {
			const data = await tmdbGet<TmdbDiscover>('/discover/movie', params);

			if (run !== this._run) {
				return;
			}

			this._page = data.page;
			this.hasMore.set(data.page < Math.min(data.total_pages, 25));
			const seen = new Set(first ? [] : this.movies().map((movie) => movie.id));
			const added = data.results
				.filter((movie) => !seen.has(movie.id))
				.map<BrowseMovie>((movie) => ({
					id: movie.id,
					title: movie.title,
					year: movie.release_date ? Number(movie.release_date.slice(0, 4)) || null : null,
					overview: movie.overview ?? '',
					rating: movie.vote_average ? Math.round(movie.vote_average * 10) / 10 : null,
					poster: movie.poster_path ? TMDB_IMAGES + 'w342' + movie.poster_path : '',
					genres: (movie.genre_ids ?? [])
						.slice(0, 2)
						.map((id) => names.get(id))
						.filter(Boolean)
						.join(', '),
				}));
			this.movies.update((list) => (first ? added : [...list, ...added]));
		} catch {
			if (run === this._run) {
				this.failed.set(true);
			}
		} finally {
			if (run === this._run) {
				this.loading.set(false);
			}
		}
	}
}
