import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { Component, computed, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { form, FormField, maxLength, minLength } from '@angular/forms/signals';
import { LanguageService, TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
import { MovieMatch, MovieSearchService, SearchError, SearchFailure } from '../../feature/search/movie-search.service';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';

type Status = 'idle' | 'loading' | 'done' | SearchFailure;

interface SpeechRecognitionLike {
	lang: string;
	interimResults: boolean;
	continuous: boolean;
	onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
	onend: (() => void) | null;
	onerror: (() => void) | null;
	start(): void;
	stop(): void;
}

const RECENT_KEY = 'movieton.recent';
const RECENT_LIMIT = 5;

/**
 * Find a movie from a line of dialogue, typed or spoken, matched against subtitles by Wyzie.
 * One message bar keeps the sent line. Before the first search it sits above the bottom menu; once
 * a search has started it sits at the top and only the list scrolls, between it and the menu. While the bar is
 * empty, or before anything is sent, the page lists recent searches; otherwise the movies found.
 */
@Component({
	imports: [FormField, MovieRowComponent, NgTemplateOutlet, TranslateDirective],
	templateUrl: './search.component.html',
})
export class SearchComponent {
	private readonly _search = inject(MovieSearchService);
	private readonly _language = inject(LanguageService);
	private readonly _translate = inject(TranslateService);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private _recognition?: SpeechRecognitionLike;

	protected readonly status = signal<Status>('idle');
	protected readonly results = signal<MovieMatch[]>([]);
	protected readonly listening = signal(false);
	protected readonly recent = signal<string[]>(this._loadRecent());
	protected readonly voiceSupported = signal(this._isBrowser && !!this._speechCtor());
	protected readonly placeholderText = this._translate.translate('Type or say a line');
	protected readonly listeningText = this._translate.translate('Listening, tap the mic to stop');

	protected readonly model = signal({ text: '' });
	protected readonly searchForm = form(this.model, (path) => {
		minLength(path.text, 3);
		maxLength(path.text, 4000);
	});
	/** A search was sent and not cleared with the bar's clear button. */
	protected readonly started = computed(() => this.status() !== 'idle');
	protected readonly showResults = computed(() => this.status() !== 'idle' && !!this.model().text.trim());
	protected readonly canSearch = computed(() => this.model().text.trim().length >= 3 && this.status() !== 'loading');

	constructor() {
		inject(DestroyRef).onDestroy(() => this._recognition?.stop());
	}

	/** Enter sends; Shift+Enter starts a new row for a second line. */
	protected onEnter(event: Event) {
		if ((event as KeyboardEvent).shiftKey) {
			return;
		}

		event.preventDefault();
		void this.find();
	}

	/** Back to the recent searches with an empty bar. */
	protected reset() {
		this._recognition?.stop();
		this.status.set('idle');
		this.results.set([]);
		this.model.set({ text: '' });
	}

	protected toggleListening() {
		if (this.listening()) {
			this._recognition?.stop();

			return;
		}

		const Ctor = this._speechCtor();

		if (!Ctor) {
			return;
		}

		const recognition = new Ctor();

		recognition.lang = this._language.language() === 'ua' ? 'uk-UA' : 'en-US';
		recognition.interimResults = true;
		recognition.continuous = false;
		recognition.onresult = (event) => {
			let text = '';

			for (let i = 0; i < event.results.length; i++) {
				text += event.results[i][0].transcript;
			}

			this.model.set({ text: text.trim() });
		};
		recognition.onerror = () => this.listening.set(false);
		recognition.onend = () => {
			this.listening.set(false);

			if (this.canSearch()) {
				void this.find();
			}
		};
		this._recognition = recognition;
		this.listening.set(true);
		recognition.start();
	}

	protected async find(text = this.model().text) {
		const query = text.trim();

		if (query.length < 3) {
			return;
		}

		this.model.set({ text: query });
		this.status.set('loading');
		this.results.set([]);

		try {
			const results = await this._search.search(query);

			this.results.set(results);
			this.status.set('done');
			this._remember(query.split(/\r?\n/)[0]);
		} catch (error) {
			this.status.set(error instanceof SearchError ? error.reason : 'network');
		}
	}

	protected clearRecent() {
		this.recent.set([]);
		this._storeRecent([]);
	}

	protected clock(ms: number | null): string {
		if (ms == null) {
			return '';
		}

		const total = Math.max(0, Math.round(ms / 1000));
		const h = Math.floor(total / 3600);
		const m = Math.floor((total % 3600) / 60);
		const s = total % 60;

		return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
	}

	private _speechCtor(): (new () => SpeechRecognitionLike) | undefined {
		if (!this._isBrowser) {
			return undefined;
		}

		const w = window as unknown as Record<string, new () => SpeechRecognitionLike>;

		return w['SpeechRecognition'] ?? w['webkitSpeechRecognition'];
	}

	private _remember(query: string) {
		const next = [query, ...this.recent().filter((item) => item !== query)].slice(0, RECENT_LIMIT);

		this.recent.set(next);
		this._storeRecent(next);
	}

	private _loadRecent(): string[] {
		if (!this._isBrowser) {
			return [];
		}

		try {
			const value = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');

			return Array.isArray(value) ? value.filter((item) => typeof item === 'string').slice(0, RECENT_LIMIT) : [];
		} catch {
			return [];
		}
	}

	private _storeRecent(items: string[]) {
		try {
			localStorage.setItem(RECENT_KEY, JSON.stringify(items));
		} catch {
			// Storage can be blocked; recent searches are a convenience only.
		}
	}
}
