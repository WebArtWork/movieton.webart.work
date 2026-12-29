import { isPlatformBrowser } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, PLATFORM_ID, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { isoDay as iso, LibraryService } from '../../feature/library/library.service';
import { CalendarEntry, ShowProgress, ShowProgressService } from '../../feature/library/show-progress.service';

interface Cell {
	date: string;
	day: number;
	inMonth: boolean;
	entries: CalendarEntry[];
}

/**
 * The shows the user tracks: what to watch next and how many episodes are left (from TMDB's episode
 * counts and the episodes ticked off), and a month calendar of when episodes air.
 */
@Component({
	selector: 'app-library-calendar',
	imports: [RouterLink, TranslateDirective],
	templateUrl: './library-calendar.component.html',
})
export class LibraryCalendarComponent {
	private readonly _library = inject(LibraryService);
	private readonly _shows = inject(ShowProgressService);
	private readonly _language = inject(LanguageService).language;

	protected readonly progress = this._shows.progress;
	protected readonly loading = this._shows.loading;
	protected readonly failed = this._shows.failed;
	protected readonly tracked = this._library.trackedShows;
	/** Today in the user's time zone; a timer and the Today button keep it current. */
	protected readonly today = signal(iso(new Date()));
	protected readonly month = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
	protected readonly selected = signal(iso(new Date()));
	protected readonly locale = computed(() => (this._language() === 'ua' ? 'uk' : 'en'));

	protected readonly monthTitle = computed(() =>
		this.month().toLocaleDateString(this.locale(), { month: 'long', year: 'numeric' }),
	);
	/** Monday first. */
	protected readonly weekdays = computed(() =>
		Array.from({ length: 7 }, (_, index) =>
			new Date(2024, 0, 1 + index).toLocaleDateString(this.locale(), { weekday: 'short' }),
		),
	);
	protected readonly weeks = computed<Cell[][]>(() => {
		const first = this.month();
		const byDate = new Map<string, CalendarEntry[]>();

		for (const entry of this._shows.calendar()) {
			byDate.set(entry.date, [...(byDate.get(entry.date) ?? []), entry]);
		}

		const offset = (first.getDay() + 6) % 7;
		const weeks: Cell[][] = [];

		for (let week = 0; week < 6; week++) {
			const row: Cell[] = [];

			for (let weekday = 0; weekday < 7; weekday++) {
				const date = new Date(first.getFullYear(), first.getMonth(), 1 - offset + week * 7 + weekday);
				const key = iso(date);

				row.push({ date: key, day: date.getDate(), inMonth: date.getMonth() === first.getMonth(), entries: byDate.get(key) ?? [] });
			}

			weeks.push(row);
		}

		// Drop a last row that belongs to the next month entirely.
		return weeks[5].every((cell) => !cell.inMonth) ? weeks.slice(0, 5) : weeks;
	});
	protected readonly dayEntries = computed(() => this._shows.calendar().filter((entry) => entry.date === this.selected()));

	constructor() {
		if (isPlatformBrowser(inject(PLATFORM_ID))) {
			// A page left open past midnight moves its today marker (and reloads, so new air dates show).
			const timer = setInterval(() => {
				const day = iso(new Date());

				if (day !== this.today()) {
					this.today.set(day);
					void this._shows.load(this._language());
				}
			}, 60_000);

			inject(DestroyRef).onDestroy(() => clearInterval(timer));
		}

		effect(() => {
			const language = this._language();

			// Reload when a show is added to the library.
			this._library.trackedShows();
			untracked(() => void this._shows.load(language));
		});
	}

	protected moveMonth(step: number) {
		const current = this.month();

		this.month.set(new Date(current.getFullYear(), current.getMonth() + step, 1));
	}

	protected goToday() {
		const now = new Date();

		this.month.set(new Date(now.getFullYear(), now.getMonth(), 1));
		this.today.set(iso(now));
		this.selected.set(iso(now));
	}

	protected label(cell: Cell): string {
		const text = new Date(`${cell.date}T12:00:00`).toLocaleDateString(this.locale(), { weekday: 'long', day: 'numeric', month: 'long' });

		return cell.entries.length ? `${text} (${cell.entries.length})` : text;
	}

	protected dateText(value: string): string {
		return value ? new Date(`${value}T12:00:00`).toLocaleDateString(this.locale(), { day: 'numeric', month: 'long' }) : '';
	}

	protected percent(show: ShowProgress): number {
		return show.aired ? Math.round((show.watched / show.aired) * 100) : 0;
	}

	protected markNext(show: ShowProgress) {
		const next = show.nextToWatch;

		if (next) {
			this._library.toggleEpisode(show.item, next.season, next.episode);
		}
	}

	protected toggle(entry: CalendarEntry) {
		this._library.toggleEpisode(entry.item, entry.season, entry.episode);
	}
}
