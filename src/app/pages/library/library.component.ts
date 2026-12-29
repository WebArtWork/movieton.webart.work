import { Component, computed, effect, inject, signal } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { BrowseService } from '../../feature/library/browse.service';
import { LibraryItem, LibraryService } from '../../feature/library/library.service';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';
import { SAMPLE_CATALOG } from '../../shared/sample-movies';
import { LibraryCalendarComponent } from './library-calendar.component';
import { LibraryForYouComponent } from './library-for-you.component';

type Tab = 'foryou' | 'want' | 'watched' | 'calendar' | 'browse';

const TABS: readonly { id: Tab; label: string }[] = [
	{ id: 'foryou', label: 'For you' },
	{ id: 'want', label: 'Want to watch' },
	{ id: 'watched', label: 'Watched' },
	{ id: 'calendar', label: 'Calendar' },
	{ id: 'browse', label: 'Browse' },
];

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
	protected readonly browse = inject(BrowseService);

	protected readonly tabs = TABS;
	protected readonly tab = signal<Tab>('foryou');
	protected readonly counts = computed<Record<Tab, number | null>>(() => ({
		foryou: null,
		want: this._library.wantList().length,
		watched: this._library.watchedList().length,
		calendar: null,
		browse: null,
	}));
	protected readonly list = computed<LibraryItem[]>(() =>
		this.tab() === 'watched' ? this._library.watchedList() : this._library.wantList(),
	);

	/** Offline fallback for Browse: the sample catalog and its few genres. */
	protected readonly sample = SAMPLE_CATALOG;

	constructor() {
		effect(() => {
			if (this.tab() === 'browse') {
				this.browse.start();
			}
		});
	}

	/** Arrow keys move between tabs, like any tab list. */
	protected onTabKey(event: KeyboardEvent) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

		if (!step) {
			return;
		}

		event.preventDefault();
		const index = (TABS.findIndex((tab) => tab.id === this.tab()) + step + TABS.length) % TABS.length;

		this.tab.set(TABS[index].id);
		queueMicrotask(() => document.getElementById(`library-tab-${TABS[index].id}`)?.focus());
	}
}
