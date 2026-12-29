import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { LanguageService, TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
import { LibraryService, MediaType } from '../../feature/library/library.service';
import { Recommendation, RecommendationsService } from '../../feature/recommendations/recommendations.service';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';

const PAGE = 20;

/** A row of the list: a suggestion, or a popular title that fills the list. */
interface Row {
	id: number;
	type: MediaType;
	title: string;
	year: number | null;
	poster: string;
	overview: string;
	meta: string;
	reason: Recommendation['reason'];
}

/**
 * The For you tab of the Library: what to watch next, built from taste: the titles marked watched, liked or loved in the library,
 * their writers, actors, directors, tags and genres (see RecommendationsService). When the personal
 * list is short, or with an empty library, popular titles from TMDB fill it. 20 rows at a time.
 */
@Component({
	selector: 'app-library-for-you',
	imports: [MovieRowComponent, TranslateDirective],
	templateUrl: './library-for-you.component.html',
	host: { class: 'block' },
})
export class LibraryForYouComponent {
	private readonly _library = inject(LibraryService);
	private readonly _recommendations = inject(RecommendationsService);
	private readonly _language = inject(LanguageService).language;
	private readonly _translate = inject(TranslateService);

	/**
	 * What was in the library when the tab opened. Titles in it are left out of the list, but only on
	 * the next visit: a title you act on stays where it is, so its buttons do not move under your finger.
	 */
	private readonly _owned = signal<ReadonlySet<string>>(new Set(this._library.owned()));
	private _opened = false;

	protected readonly personal = this._recommendations.personal;
	protected readonly loading = this._recommendations.loading;
	protected readonly popularLoading = this._recommendations.popularLoading;
	protected readonly popularFailed = this._recommendations.popularFailed;
	protected readonly hideLabel = this._translate.translate('Not interested');
	/** How many rows are on screen; "Show more" adds a page. */
	protected readonly shown = signal(PAGE);
	/** Every row that can be shown: the personal list, then the popular titles. */
	private readonly _all = computed<Row[]>(() => {
		// Nothing to act on while the personal list is on its way, so no row moves when it arrives.
		if (!this._library.ready() || this._recommendations.loading()) {
			return [];
		}

		const owned = this._owned();
		const seen = new Set<string>();
		const rows: Row[] = [];

		for (const item of [...this._recommendations.list(), ...this._recommendations.popular()]) {
			const key = `${item.type}-${item.id}`;

			if (owned.has(key) || seen.has(key)) {
				continue;
			}

			seen.add(key);
			rows.push({
				id: item.id,
				type: item.type,
				title: item.title,
				year: item.year,
				poster: item.poster,
				overview: item.overview,
				meta: [item.year, item.rating ? `★ ${item.rating}` : ''].filter(Boolean).join(' · '),
				reason: item.reason,
			});
		}

		return rows;
	});
	protected readonly rows = computed(() => this._all().slice(0, this.shown()));
	protected readonly canMore = computed(() => this._all().length > this.shown() || this._recommendations.popularHasMore());

	constructor() {
		effect(() => {
			const language = this._language();

			// A signed-in user's library is pulled first; the tab opens on it, not on an empty copy.
			if (!this._library.ready()) {
				return;
			}

			// Built once, when the tab opens, from the library as it is then.
			untracked(() => {
				if (!this._opened) {
					this._opened = true;
					this._owned.set(new Set(this._library.owned()));
				}

				void this._recommendations.refresh(language);
			});
		});

		// Popular titles top the list up to what is on screen, a page at a time.
		effect(() => {
			const language = this._language();

			if (!this._library.ready() || this._recommendations.loading() || this._popularStalled()) {
				return;
			}

			if (this._all().length < this.shown()) {
				untracked(() => void this._recommendations.loadPopular(language));
			}
		});
	}

	private _popularStalled(): boolean {
		return this._recommendations.popularLoading() || this._recommendations.popularFailed() || !this._recommendations.popularHasMore();
	}

	protected more() {
		this.shown.update((count) => count + PAGE);
	}

	protected retryPopular() {
		void this._recommendations.loadPopular(this._language());
	}

	protected isHidden(row: Row): boolean {
		return !!this._library.item(row)?.hidden;
	}

	/** Not interested (or undo): a hidden title never comes back in suggestions. */
	protected toggleHidden(row: Row) {
		this._library.toggleHidden({ id: row.id, type: row.type, title: row.title, poster: row.poster, year: row.year });
	}

	protected trackRow(_index: number, row: Row) {
		return `${row.type}-${row.id}`;
	}
}
