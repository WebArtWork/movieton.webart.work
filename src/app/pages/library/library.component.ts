import { Component, computed, inject, signal } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { LibraryItem, LibraryService } from '../../feature/library/library.service';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';
import { CatalogMovie, SAMPLE_CATALOG } from '../../shared/sample-movies';
import { LibraryCalendarComponent } from './library-calendar.component';

type Tab = 'want' | 'watched' | 'calendar' | 'browse';

const TABS: readonly { id: Tab; label: string }[] = [
	{ id: 'want', label: 'Want to watch' },
	{ id: 'watched', label: 'Watched' },
	{ id: 'calendar', label: 'Calendar' },
	{ id: 'browse', label: 'Browse' },
];

/**
 * The user's own library in tabs: titles to watch, titles watched, a calendar of tracked shows and
 * the catalog to browse by genre. The first three read LibraryService.
 */
@Component({
	imports: [LibraryCalendarComponent, MovieRowComponent, TranslateDirective],
	templateUrl: './library.component.html',
})
export class LibraryComponent {
	private readonly _library = inject(LibraryService);

	protected readonly tabs = TABS;
	protected readonly tab = signal<Tab>(this._library.wantList().length || this._library.watchedList().length ? 'want' : 'browse');
	protected readonly counts = computed<Record<Tab, number | null>>(() => ({
		want: this._library.wantList().length,
		watched: this._library.watchedList().length,
		calendar: null,
		browse: null,
	}));
	protected readonly list = computed<LibraryItem[]>(() =>
		this.tab() === 'watched' ? this._library.watchedList() : this._library.wantList(),
	);

	protected readonly genres = [...new Set(SAMPLE_CATALOG.map((movie) => movie.genre))].sort();
	protected readonly genre = signal<CatalogMovie['genre'] | null>(null);
	protected readonly movies = computed(() => {
		const genre = this.genre();

		return genre ? SAMPLE_CATALOG.filter((movie) => movie.genre === genre) : SAMPLE_CATALOG;
	});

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
