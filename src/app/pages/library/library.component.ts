import { afterNextRender, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { BrowseService } from '../../feature/library/browse.service';
import { LibraryDetailsService } from '../../feature/library/library-details.service';
import { LibraryItem, LibraryService } from '../../feature/library/library.service';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';
import { WORLDS, World, WorldKind, worldTags } from '../../feature/worlds/worlds.data';
import { WorldsService } from '../../feature/worlds/worlds.service';
import { SAMPLE_CATALOG } from '../../shared/sample-movies';
import { LibraryCalendarComponent } from './library-calendar.component';
import { LibraryForYouComponent } from './library-for-you.component';
import { LIBRARY_TABS, LibraryTab as Tab } from './library-tabs';

const TABS = LIBRARY_TABS;

const KIND_LABELS: Record<WorldKind, string> = {
	movies: 'Movies',
	series: 'Series',
	books: 'Books',
	comics: 'Comics',
	games: 'Games',
};

/**
 * The user's own library in tabs: what to watch next (For you), titles to watch, titles watched, a
 * calendar of tracked shows and the catalog to browse by genre. All but Browse read LibraryService.
 */
@Component({
	imports: [LibraryCalendarComponent, LibraryForYouComponent, MovieRowComponent, TranslateDirective],
	templateUrl: './library.component.html',
})
export class LibraryComponent {
	private readonly _library = inject(LibraryService);
	private readonly _details = inject(LibraryDetailsService);
	private readonly _worlds = inject(WorldsService);
	protected readonly browse = inject(BrowseService);
	protected readonly language = inject(LanguageService).language;

	protected readonly tabs = TABS;
	private readonly _router = inject(Router);
	private readonly _slug = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });

	/** The tab in the address; an address with an unknown tab shows the first one. */
	protected readonly tab = computed<Tab>(() => TABS.find((item) => item.slug === this._slug().get('tab'))?.id ?? 'foryou');
	/**
	 * False on the server and during the first browser render. Whatever comes from this device (the saved
	 * lists, their counts, the cached covers) waits for it, so the prerendered page and hydration match.
	 */
	protected readonly rendered = signal(false);
	protected readonly counts = computed<Record<Tab, number | null>>(() => ({
		foryou: null,
		want: this.rendered() ? this._library.wantList().length : null,
		watched: this.rendered() ? this._library.watchedList().length : null,
		calendar: null,
		browse: null,
		worlds: null,
	}));
	/** The description and rating of a saved title, once TMDB has answered. */
	protected summary(item: LibraryItem) {
		return this._details.summary(item, this.language());
	}

	protected readonly list = computed<LibraryItem[]>(() => {
		if (!this.rendered()) {
			return [];
		}

		return this.tab() === 'watched' ? this._library.watchedList() : this._library.wantList();
	});

	protected readonly worlds = WORLDS;
	protected readonly kindLabel = KIND_LABELS;

	protected readonly tags = worldTags;

	/** The poster that stands for a world, once TMDB has answered. */
	protected worldCover(world: World) {
		return this._worlds.cover(world);
	}

	/** The blurb of a world in the app's language. */
	protected blurb(world: World) {
		return world.blurb[this.language() === 'ua' ? 'ua' : 'en'];
	}

	/** Offline fallback for Browse: the sample catalog and its few genres. */
	protected readonly sample = SAMPLE_CATALOG;

	constructor() {
		afterNextRender(() => this.rendered.set(true));

		effect(() => {
			const language = this.language();
			const items = this.tab() === 'want' || this.tab() === 'watched' ? this.list() : [];

			if (items.length) {
				void this._details.ensure(items, language);
			}
		});

		effect(() => {
			if (this.rendered() && this.tab() === 'worlds') {
				void this._worlds.start();
			}
		});

		effect(() => {
			if (this.tab() === 'browse') {
				this.browse.start();
			}
		});
	}

	protected open(slug: string) {
		void this._router.navigate(['/library', slug], { replaceUrl: false });
	}

	/** Arrow keys move between tabs, like any tab list. */
	protected onTabKey(event: KeyboardEvent) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

		if (!step) {
			return;
		}

		event.preventDefault();
		const index = (TABS.findIndex((tab) => tab.id === this.tab()) + step + TABS.length) % TABS.length;

		this.open(TABS[index].slug);
		queueMicrotask(() => document.getElementById(`library-tab-${TABS[index].id}`)?.focus());
	}
}
