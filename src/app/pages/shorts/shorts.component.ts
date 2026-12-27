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
	WritableSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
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

	return { ...movie, video: VIDEOS[movie.title], tmdbId: catalog?.tmdbId ?? 0, description: catalog?.description ?? '' };
});

type Clip = (typeof CLIPS)[number];

/**
 * Preview of the Shorts feed: one clip per screen, swipe or scroll to the next.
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
	protected readonly liked = signal<ReadonlySet<string>>(new Set());
	protected readonly saved = signal<ReadonlySet<string>>(new Set());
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
		if (video.paused) {
			void video.play().catch(() => undefined);
		} else {
			video.pause();
		}
	}

	protected toggle(set: WritableSignal<ReadonlySet<string>>, title: string) {
		set.update((current) => {
			const next = new Set(current);

			if (!next.delete(title)) {
				next.add(title);
			}

			return next;
		});
	}
}
