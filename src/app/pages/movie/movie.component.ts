import { isPlatformBrowser, Location } from '@angular/common';
import { Component, computed, inject, PLATFORM_ID } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ngxResource } from '@wawjs/ngx-core';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { map } from 'rxjs';
import { MediaType, MovieDetails, MovieDetailsService } from '../../feature/movie/movie-details.service';
import { LibraryActionsComponent } from '../../shared/library-actions/library-actions.component';
import { EpisodesComponent } from './episodes.component';

/** What Find a movie passes along, so the page can show where the line is said. */
export interface MovieQuoteState {
	quote?: string;
	timeMs?: number | null;
	season?: number | null;
	episode?: number | null;
}

/**
 * The profile of one movie or show (`/movie/:id`, `/tv/:id`, TMDB ids), laid out like common movie
 * pages: backdrop hero with poster and key facts, actions, overview, credits, cast, where to watch,
 * details and similar titles. Data comes from TMDB in the user's language; rendered in the browser.
 */
@Component({
	imports: [EpisodesComponent, LibraryActionsComponent, RouterLink, TranslateDirective],
	templateUrl: './movie.component.html',
})
export class MovieComponent {
	private readonly _details = inject(MovieDetailsService);
	private readonly _language = inject(LanguageService);
	private readonly _location = inject(Location);
	private readonly _route = inject(ActivatedRoute);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

	private readonly _params = toSignal(
		this._route.paramMap.pipe(
			map((params) => ({
				type: (this._route.snapshot.data['type'] as MediaType) ?? 'movie',
				id: Number(params.get('id')),
			})),
		),
		{ requireSync: true },
	);

	/** The line from Find a movie, when the user came from there. */
	protected readonly quote: MovieQuoteState =
		(inject(Router).currentNavigation()?.extras.state as MovieQuoteState | undefined) ??
		(this._isBrowser ? ((history.state ?? {}) as MovieQuoteState) : {});

	protected readonly movie = ngxResource<MovieDetails | undefined, { type: MediaType; id: number; language: string } | undefined>({
		params: () => {
			const { type, id } = this._params();
			const language = this._language.language() || 'en';

			return this._isBrowser && id ? { type, id, language } : undefined;
		},
		loader: ({ params }) => this._details.load(params.type, params.id, params.language),
	});

	/** Runtime as "2h 16m". */
	protected readonly runtime = computed(() => {
		const minutes = this.movie.hasValue() ? this.movie.value()?.runtime : null;

		if (!minutes) {
			return '';
		}

		const h = Math.floor(minutes / 60);
		const m = minutes % 60;

		return h ? `${h}h ${m ? m + 'm' : ''}`.trim() : `${m}m`;
	});

	protected readonly language = computed(() => {
		const code = this.movie.hasValue() ? this.movie.value()?.originalLanguage : '';

		if (!code) {
			return '';
		}

		try {
			return new Intl.DisplayNames([this._locale()], { type: 'language' }).of(code) ?? code;
		} catch {
			return code;
		}
	});

	protected back() {
		this._location.back();
	}

	protected clock(ms: number | null | undefined): string {
		if (ms == null) {
			return '';
		}

		const total = Math.max(0, Math.round(ms / 1000));
		const h = Math.floor(total / 3600);
		const m = Math.floor((total % 3600) / 60);
		const s = total % 60;

		return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
	}

	protected date(value: string): string {
		if (!value) {
			return '';
		}

		return new Date(value).toLocaleDateString(this._locale(), { year: 'numeric', month: 'long', day: 'numeric' });
	}

	protected money(value: number | null): string {
		return value ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value) : '';
	}

	private _locale() {
		return this._language.language() === 'ua' ? 'uk-UA' : 'en-US';
	}
}
