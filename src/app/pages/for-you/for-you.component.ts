import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { LibraryService, MediaType } from '../../feature/library/library.service';
import { Recommendation, RecommendationsService } from '../../feature/recommendations/recommendations.service';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';
import { SAMPLE_CATALOG } from '../../shared/sample-movies';

/** A row of the list: a real suggestion or, to fill the list, a sample title. */
interface Row {
	id: number;
	type: MediaType;
	title: string;
	year: number | null;
	poster: string;
	overview: string;
	meta: string;
	genre: string;
	reason: Recommendation['reason'];
}

/**
 * What to watch next, built from taste: the titles marked watched, liked or loved in the library,
 * their directors, writers and tags (see RecommendationsService). Until the library has anything
 * in it, or when the list runs short, it shows the sample catalog.
 */
@Component({
	imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, MovieRowComponent, TranslateDirective],
	templateUrl: './for-you.component.html',
	host: { class: 'fixed inset-x-0 bottom-[6.5rem] top-[var(--topbar-h,4.25rem)] z-0 flex flex-col' },
})
export class ForYouComponent {
	private readonly _library = inject(LibraryService);
	private readonly _recommendations = inject(RecommendationsService);
	private readonly _language = inject(LanguageService).language;

	/**
	 * What was in the library when the page opened. Titles in it are left out of the list, but only on
	 * the next visit: a title you act on stays where it is, so its buttons do not move under your finger.
	 */
	private readonly _owned = signal<ReadonlySet<string>>(new Set(this._library.owned()));
	private _opened = false;

	/** The 152px card plus its 12px bottom gap. */
	protected readonly rowHeight = 164;
	protected readonly personal = this._recommendations.personal;
	protected readonly loading = this._recommendations.loading;
	protected readonly rows = computed<Row[]>(() => {
		// Nothing to act on while the personal list is on its way, so no row moves when it arrives.
		if (!this._library.ready() || this._recommendations.loading()) {
			return [];
		}

		const owned = this._owned();
		const personal: Row[] = this._recommendations
			.list()
			.filter((item) => !owned.has(`${item.type}-${item.id}`))
			.map((item) => ({
				id: item.id,
				type: item.type,
				title: item.title,
				year: item.year,
				poster: item.poster,
				overview: item.overview,
				meta: [item.year, item.rating ? `★ ${item.rating}` : ''].filter(Boolean).join(' · '),
				genre: '',
				reason: item.reason,
			}));
		const taken = new Set(personal.map((row) => `${row.type}-${row.id}`));
		const samples: Row[] = SAMPLE_CATALOG.filter((movie) => !owned.has(`movie-${movie.tmdbId}`) && !taken.has(`movie-${movie.tmdbId}`)).map(
			(movie) => ({
				id: movie.tmdbId,
				type: 'movie',
				title: movie.title,
				year: movie.year,
				poster: movie.poster,
				overview: movie.description,
				meta: String(movie.year),
				genre: movie.genre,
				reason: null,
			}),
		);

		return [...personal, ...samples];
	});

	constructor() {
		effect(() => {
			const language = this._language();

			// A signed-in user's library is pulled first; the page opens on it, not on an empty copy.
			if (!this._library.ready()) {
				return;
			}

			// Built once, when the page opens, from the library as it is then.
			untracked(() => {
				if (!this._opened) {
					this._opened = true;
					this._owned.set(new Set(this._library.owned()));
				}

				void this._recommendations.refresh(language);
			});
		});
	}

	protected trackRow(_index: number, row: Row) {
		return `${row.type}-${row.id}`;
	}
}
