import { isPlatformBrowser } from '@angular/common';
import {
	afterNextRender,
	Component,
	DestroyRef,
	effect,
	ElementRef,
	inject,
	PLATFORM_ID,
	signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { LibraryService, LibraryStatus, MovieRef } from '../../feature/library/library.service';
import { MovieDetails, MovieDetailsService } from '../../feature/movie/movie-details.service';
import { MovieFact, MovieFactsService } from '../../feature/movie/movie-facts.service';
import { SAMPLE_CATALOG, sampleMovies } from '../../shared/sample-movies';

/** Free portrait stock clips from Pexels (hotlinked), standing in for movie clips. */
const VIDEOS: Record<string, string> = {
	Interstellar: 'https://videos.pexels.com/video-files/39054455/16618522_720_1280_30fps.mp4',
	Contact: 'https://videos.pexels.com/video-files/27638338/12191401_720_1280_25fps.mp4',
	Gravity: 'https://videos.pexels.com/video-files/36362323/15422439_720_1280_30fps.mp4',
	Arrival: 'https://videos.pexels.com/video-files/36637656/15533123_540_960_60fps.mp4',
};

const CLIPS = sampleMovies('Interstellar', 'Contact', 'Gravity', 'Arrival').map((movie) => {
	const catalog = SAMPLE_CATALOG.find((item) => item.title === movie.title);

	return {
		...movie,
		video: VIDEOS[movie.title],
		tmdbId: catalog?.tmdbId ?? 0,
		description: catalog?.description ?? '',
		poster: catalog?.poster ?? '',
	};
});

type Clip = (typeof CLIPS)[number];

/**
 * Preview of the Shorts feed: one clip per screen. Swipe up or down for the previous or next clip;
 * swipe left to mark it watched and right to save it to watch later (the buttons do the same).
 * The feed fills the whole screen. The topbar (see TopbarComponent) and the page menu float over the
 * video, and so do the actions. Each clip has a small title that opens the movie page, a short
 * description and, under "More", facts from TMDB, Wikipedia and AI (see MovieFactsService).
 */
@Component({
	imports: [RouterLink, TranslateDirective],
	templateUrl: './shorts.component.html',
	host: { class: 'fixed inset-0 z-30 block bg-[var(--c-bg-primary)]' },
})
export class ShortsComponent {
	private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private readonly _details = inject(MovieDetailsService);
	private readonly _facts = inject(MovieFactsService);
	private readonly _library = inject(LibraryService);
	protected readonly language = inject(LanguageService).language;

	protected readonly clips = CLIPS;
	/** TMDB details by movie id, in the app's language: title, overview, numbers for the facts. */
	protected readonly details = signal<Record<number, MovieDetails>>({});
	/** The title of the clip whose description and facts are open. */
	protected readonly expanded = signal<string | null>(null);
	private readonly _loading = new Map<string, Promise<MovieDetails | undefined>>();
	protected readonly railButton =
		'theme-glass-button theme-focus inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md hover:bg-black/75 aria-pressed:border-white/70 aria-pressed:bg-black/80';
	protected readonly muted = signal(true);
	/** A short confirmation after a swipe or a button, shown on the clip. */
	protected readonly notice = signal<{ id: number; text: string; side: 'left' | 'right' | 'center' } | null>(null);
	private _noticeTimer?: ReturnType<typeof setTimeout>;
	private _swipe: { x: number; y: number; id: number } | null = null;
	private _swipedAt = 0;
	protected readonly shareNotice = signal<{ id: number; text: string } | null>(null);

	constructor() {
		if (!this._isBrowser) {
			return;
		}

		// Titles and descriptions come from TMDB in the app's language; reload when it changes.
		effect(() => {
			this.language();

			for (const clip of this.clips) {
				void this._load(clip);
			}
		});

		afterNextRender(() => {
			// Play the clip that fills the screen and pause the others.
			const observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						const video = entry.target.querySelector('video');

						if (!video) {
							continue;
						}

						if (entry.isIntersecting) {
							video.muted = this.muted();
							void video.play().catch(() => undefined);
							this._activate(Number((entry.target as HTMLElement).dataset['index']));
						} else {
							video.pause();
						}
					}
				},
				{ root: this._host.nativeElement.firstElementChild, threshold: 0.6 },
			);

			this._host.nativeElement.querySelectorAll('[data-slide]').forEach((slide) => observer.observe(slide));
			this._observer = observer;
		});

		inject(DestroyRef).onDestroy(() => this._observer?.disconnect());
	}

	private _observer?: IntersectionObserver;

	protected title(clip: Clip): string {
		return this.details()[clip.tmdbId]?.title || clip.title;
	}

	protected description(clip: Clip): string {
		return this.details()[clip.tmdbId]?.overview || clip.description;
	}

	protected factsOf(clip: Clip): MovieFact[] {
		return this._facts.facts()[MovieFactsService.key({ id: clip.tmdbId, language: this._lang() })] ?? [];
	}

	protected toggleMore(title: string) {
		this.expanded.update((current) => (current === title ? null : title));
	}

	protected async share(clip: Clip) {
		this.shareNotice.set(null);
		const url = new URL(`/movie/${clip.tmdbId}`, window.location.origin).href;

		try {
			if (navigator.share) {
				await navigator.share({ title: this.title(clip), url });
				return;
			}

			await navigator.clipboard.writeText(url);
			this.shareNotice.set({ id: clip.tmdbId, text: 'Link copied' });
		} catch (error) {
			if (error instanceof DOMException && error.name === 'AbortError') {
				return;
			}

			this.shareNotice.set({ id: clip.tmdbId, text: 'Could not share this movie' });
		}
	}

	private _lang(): string {
		return this.language() || 'en';
	}

	/** Loads the details of one clip (once per language) and shows its TMDB fact. */
	private _load(clip: Clip): Promise<MovieDetails | undefined> {
		const language = this._lang();
		const key = `${clip.tmdbId}:${language}`;

		if (!this._loading.has(key)) {
			this._loading.set(
				key,
				this._details
					.load('movie', clip.tmdbId, language)
					.then((details) => {
						this.details.update((all) => ({ ...all, [clip.tmdbId]: details }));
						this._facts.setStats(
							{ id: clip.tmdbId, title: details.title, originalTitle: details.originalTitle, year: details.year, language },
							details,
						);

						return details;
					})
					.catch(() => undefined),
			);
		}

		return this._loading.get(key)!;
	}

	/** The clip on screen gets its Wikipedia and AI facts, so nothing is fetched for clips nobody reaches. */
	private _activate(index: number) {
		const clip = this.clips[index];

		if (!clip?.tmdbId) {
			return;
		}

		void this._load(clip).then((details) =>
			this._facts.loadWeb({
				id: clip.tmdbId,
				title: details?.title || clip.title,
				originalTitle: details?.originalTitle || clip.title,
				year: details?.year ?? clip.year,
				language: this._lang(),
			}),
		);
	}

	protected toggleMute() {
		this.muted.update((value) => !value);
		this._host.nativeElement.querySelectorAll('video').forEach((video) => (video.muted = this.muted()));
	}

	protected togglePlay(video: HTMLVideoElement) {
		if (Date.now() - this._swipedAt < 400) {
			return;
		}

		if (video.paused) {
			void video.play().catch(() => undefined);
		} else {
			video.pause();
		}
	}

	protected ref(clip: Clip): MovieRef {
		return { id: clip.tmdbId, type: 'movie', title: this.title(clip), poster: clip.poster, year: clip.year };
	}

	protected status(clip: Clip): LibraryStatus | null {
		return this._library.item({ id: clip.tmdbId, type: 'movie' })?.status ?? null;
	}

	protected liked(clip: Clip): boolean {
		return this._library.item({ id: clip.tmdbId, type: 'movie' })?.reaction === 'like';
	}

	protected toggleStatus(clip: Clip, status: LibraryStatus) {
		this._library.toggleStatus(this.ref(clip), status);
	}

	protected like(clip: Clip) {
		this._library.react(this.ref(clip), 'like');
	}

	/** A swipe belongs to the pointer that started it; a second finger is ignored. */
	protected swipeStart(event: PointerEvent) {
		if (!this._swipe) {
			this._swipe = { x: event.clientX, y: event.clientY, id: event.pointerId };
		}
	}

	protected swipeCancel(event: PointerEvent) {
		if (this._swipe?.id === event.pointerId) {
			this._swipe = null;
		}
	}

	/** Left means watched, right means want to watch. A mostly vertical move is the feed scrolling. */
	protected swipeEnd(event: PointerEvent, clip: Clip) {
		const start = this._swipe;

		if (!start || start.id !== event.pointerId) {
			return;
		}

		this._swipe = null;

		const dx = event.clientX - start.x;
		const dy = event.clientY - start.y;

		if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) {
			return;
		}

		this._swipedAt = Date.now();
		const status: LibraryStatus = dx < 0 ? 'watched' : 'want';

		if (this.status(clip) !== status) {
			this._library.toggleStatus(this.ref(clip), status);
		}

		this._announce(clip, dx < 0 ? 'Marked as watched' : 'Saved to want to watch', dx < 0 ? 'left' : 'right');
	}

	private _announce(clip: Clip, text: string, side: 'left' | 'right' | 'center') {
		clearTimeout(this._noticeTimer);
		this.notice.set({ id: clip.tmdbId, text, side });
		this._noticeTimer = setTimeout(() => this.notice.set(null), 1600);
	}
}
