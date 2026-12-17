import { isPlatformBrowser } from '@angular/common';
import { Component, computed, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { form, FormField, maxLength, minLength } from '@angular/forms/signals';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { MovieMatch, MovieSearchService, SearchError, SearchFailure } from '../../feature/search/movie-search.service';

type Mode = 'voice' | 'text';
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

/** Find a movie from a line of dialogue: typed or spoken, matched against subtitles by Wyzie. */
@Component({
	imports: [FormField, TranslateDirective],
	templateUrl: './search.component.html',
})
export class SearchComponent {
	private readonly _search = inject(MovieSearchService);
	private readonly _language = inject(LanguageService);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private _recognition?: SpeechRecognitionLike;

	protected readonly mode = signal<Mode>('voice');
	protected readonly status = signal<Status>('idle');
	protected readonly results = signal<MovieMatch[]>([]);
	protected readonly listening = signal(false);
	protected readonly recent = signal<string[]>(this._loadRecent());
	protected readonly voiceSupported = signal(this._isBrowser && !!this._speechCtor());
	protected readonly bars = [3, 6, 9, 5, 8, 4, 7, 3, 6];

	protected readonly model = signal({ text: '' });
	protected readonly searchForm = form(this.model, (path) => {
		minLength(path.text, 3);
		maxLength(path.text, 4000);
	});
	protected readonly canSearch = computed(() => this.model().text.trim().length >= 3 && this.status() !== 'loading');

	constructor() {
		inject(DestroyRef).onDestroy(() => this._recognition?.stop());
	}

	protected setMode(mode: Mode) {
		this.mode.set(mode);

		if (mode === 'text') {
			this._recognition?.stop();
		}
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
