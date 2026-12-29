import { isPlatformBrowser } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, input, PLATFORM_ID, signal, untracked } from '@angular/core';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { episodeKey, isoDay, LibraryService, MovieRef } from '../../feature/library/library.service';
import { Episode, ShowProgressService } from '../../feature/library/show-progress.service';

/**
 * The episodes of a show, season by season, with a check for each one the user has watched.
 * What is ticked here feeds the calendar and "what is left" in the Library (see LibraryService).
 */
@Component({
	selector: 'app-episodes',
	imports: [TranslateDirective],
	templateUrl: './episodes.component.html',
})
export class EpisodesComponent {
	private readonly _library = inject(LibraryService);
	private readonly _shows = inject(ShowProgressService);
	private readonly _language = inject(LanguageService).language;

	readonly show = input.required<MovieRef>();
	private _run = 0;
	readonly seasons = input.required<number>();

	protected readonly season = signal(0);
	protected readonly episodes = signal<Episode[]>([]);
	protected readonly state = signal<'loading' | 'ready' | 'failed'>('loading');
	/** Today in the user's time zone; a timer keeps it current, so episodes that air at midnight unlock. */
	protected readonly today = signal(isoDay(new Date()));
	protected readonly seasonNumbers = computed(() => Array.from({ length: this.seasons() }, (_, index) => index + 1));
	private readonly _watched = computed(() => new Set(this._library.item(this.show())?.episodes ?? []));
	protected readonly watchedCount = computed(
		() => this.episodes().filter((episode) => this._watched().has(episodeKey(episode.season, episode.episode))).length,
	);
	protected readonly aired = computed(() => this.episodes().filter((episode) => this.isAired(episode)));

	constructor() {
		if (isPlatformBrowser(inject(PLATFORM_ID))) {
			const timer = setInterval(() => {
				const day = isoDay(new Date());

				if (day !== this.today()) {
					this.today.set(day);
				}
			}, 60_000);

			inject(DestroyRef).onDestroy(() => clearInterval(timer));
		}

		// Open the latest season the user has started, or the first.
		effect(() => {
			if (this.season() === 0) {
				const started = (this._library.item(this.show())?.episodes ?? []).map((key) => Number(/^s(\d+)e/.exec(key)?.[1] ?? 0));

				this.season.set(Math.min(Math.max(1, ...started), Math.max(1, this.seasons())));
			}
		});

		effect(() => {
			const season = this.season();
			const language = this._language() || 'en';
			const { id } = this.show();

			if (season > 0) {
				untracked(() => void this._load(id, season, language));
			}
		});
	}

	protected isWatched(episode: Episode): boolean {
		return this._watched().has(episodeKey(episode.season, episode.episode));
	}

	protected isAired(episode: Episode): boolean {
		return !!episode.date && episode.date <= this.today();
	}

	protected toggle(episode: Episode) {
		this._library.toggleEpisode(this.show(), episode.season, episode.episode);
	}

	/** Mark every aired episode of the season, or clear them when all are already marked. */
	protected toggleSeason() {
		// Only for the season on screen, never the previous one while a new one loads.
		if (this.state() !== 'ready' || this.episodes()[0]?.season !== this.season()) {
			return;
		}

		const aired = this.aired();
		const all = aired.length > 0 && aired.every((episode) => this.isWatched(episode));

		this._library.setSeason(this.show(), this.season(), aired.map((episode) => episode.episode), !all);
	}

	protected allWatched(): boolean {
		const aired = this.aired();

		return aired.length > 0 && aired.every((episode) => this.isWatched(episode));
	}

	protected pick(event: Event) {
		this.season.set(Number((event.target as HTMLSelectElement).value));
	}

	protected dateText(value: string): string {
		return value
			? new Date(`${value}T12:00:00`).toLocaleDateString(this._language() === 'ua' ? 'uk' : 'en', { day: 'numeric', month: 'short', year: 'numeric' })
			: '';
	}

	private async _load(id: number, season: number, language: string) {
		// Only the newest request may answer: a show, season or language picked since makes it obsolete.
		const run = ++this._run;

		this.state.set('loading');
		this.episodes.set([]);

		try {
			const episodes = await this._shows.season(id, season, language);

			if (run === this._run) {
				this.episodes.set(episodes);
				this.state.set('ready');
			}
		} catch {
			if (run === this._run) {
				this.state.set('failed');
			}
		}
	}
}
