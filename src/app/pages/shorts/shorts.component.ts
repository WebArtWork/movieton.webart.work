import { isPlatformBrowser } from '@angular/common';
import { afterEveryRender, Component, DestroyRef, effect, ElementRef, inject, PLATFORM_ID, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { LibraryService, LibraryStatus, MovieRef } from '../../feature/library/library.service';
import { MovieDetails, MovieDetailsService } from '../../feature/movie/movie-details.service';
import { MovieFact, MovieFactsService } from '../../feature/movie/movie-facts.service';
import { RecommendationsService } from '../../feature/recommendations/recommendations.service';
import { ShortsFeedService, ShortsItem } from '../../feature/shorts/shorts-feed.service';
import { loadYoutube, YT_ENDED, YT_PLAYING, YtPlayer } from '../../feature/shorts/youtube-player';

type Clip = ShortsItem;

/** A trailer counts as seen once it has been on screen this long (ms). */
const SEEN_AFTER = 2000;

/**
 * The Shorts feed: one trailer per screen, from the titles For you suggests (see ShortsFeedService),
 * played with YouTube's embedded player. Swipe up or down for the previous or next trailer;
 * swipe left to mark it watched and right to save it to watch later (the buttons do the same).
 * Only the trailer on screen has a player; a transparent layer over it takes the taps and swipes.
 * Trailers are 16:9, so they sit in the middle over a blurred copy of the poster.
 * The feed fills the whole screen. The topbar (see TopbarComponent) and the page menu float over the
 * video, and so do the actions. Each trailer has a small title that opens the movie page, a short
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
	private readonly _feed = inject(ShortsFeedService);
	private readonly _recommendations = inject(RecommendationsService);
	protected readonly language = inject(LanguageService).language;

	protected readonly clips = this._feed.items;
	protected readonly feedLoading = this._feed.loading;
	/** The trailer whose player is playing now; its thumbnail gives way to the video. */
	protected readonly playingId = signal<number | null>(null);
	/** TMDB details by movie id, in the app's language: title, overview, numbers for the facts. */
	protected readonly details = signal<Record<number, MovieDetails>>({});
	/** The id of the clip whose description and facts are open. */
	protected readonly expanded = signal<number | null>(null);
	private readonly _loading = new Map<string, Promise<MovieDetails | undefined>>();
	protected readonly railButton =
		'theme-glass-button theme-focus inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md hover:bg-black/75 aria-pressed:border-white/70 aria-pressed:bg-black/80';
	protected readonly muted = signal(true);
	/** A short confirmation after a swipe or a button, shown on the clip. */
	protected readonly notice = signal<{ id: number; text: string; side: 'left' | 'right' | 'center' } | null>(null);
	protected readonly shareNotice = signal<{ id: number; text: string } | null>(null);
	private _noticeTimer?: ReturnType<typeof setTimeout>;
	private _seenTimer?: ReturnType<typeof setTimeout>;
	private _swipe: { x: number; y: number; id: number } | null = null;
	private _swipedAt = 0;
	private _observer?: IntersectionObserver;
	private _player?: YtPlayer;
	/** Identifies the latest player; an older one that finishes loading later is thrown away. */
	private _mounted = 0;
	private _active = -1;
	/** The trailer on screen; a dropped one leaves its index to the next, which must still get a player. */
	private _activeId = -1;
	/** Identifies the latest start; a refresh that finishes after the page was left or the language changed starts nothing. */
	private _start = 0;

	constructor() {
		if (!this._isBrowser) {
			return;
		}

		// The feed starts from For you, once the library is in; a language change starts it over.
		effect(() => {
			const language = this.language() || 'en';

			if (!this._library.ready()) {
				return;
			}

			untracked(() => {
				this._active = -1;
				this._activeId = -1;
				this._destroyPlayer();
				const start = ++this._start;

				void this._recommendations.refresh(language).then(() => {
					if (start === this._start) {
						this._feed.start(language);
					}
				});
			});
		});

		// The trailer that fills the screen plays; slides added later are watched as they appear.
		this._observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						this._activate(Number((entry.target as HTMLElement).dataset['index']));
					}
				}
			},
			{ root: this._host.nativeElement.firstElementChild, threshold: 0.6 },
		);

		afterEveryRender(() => {
			this._host.nativeElement.querySelectorAll('[data-slide]').forEach((slide) => this._observer?.observe(slide));
		});

		inject(DestroyRef).onDestroy(() => {
			this._observer?.disconnect();
			clearTimeout(this._seenTimer);
			clearTimeout(this._noticeTimer);
			this._start++;
			this._destroyPlayer();
		});
	}

	protected title(clip: Clip): string {
		return this.details()[clip.id]?.title || clip.title;
	}

	protected description(clip: Clip): string {
		return this.details()[clip.id]?.overview || clip.overview;
	}

	protected factsOf(clip: Clip): MovieFact[] {
		return this._facts.facts()[MovieFactsService.key({ id: clip.id, language: this._lang() })] ?? [];
	}

	protected thumbnail(clip: Clip): string {
		return `https://i.ytimg.com/vi/${clip.trailer}/mqdefault.jpg`;
	}

	protected toggleMore(id: number) {
		this.expanded.update((current) => (current === id ? null : id));
	}

	protected retry() {
		this._feed.start(this._lang());
	}

	protected async share(clip: Clip) {
		this.shareNotice.set(null);
		const url = new URL(`/movie/${clip.id}`, window.location.origin).href;

		try {
			if (navigator.share) {
				await navigator.share({ title: this.title(clip), url });
				return;
			}

			await navigator.clipboard.writeText(url);
			this.shareNotice.set({ id: clip.id, text: 'Link copied' });
		} catch (error) {
			if (error instanceof DOMException && error.name === 'AbortError') {
				return;
			}

			this.shareNotice.set({ id: clip.id, text: 'Could not share this movie' });
		}
	}

	private _lang(): string {
		return this.language() || 'en';
	}

	/** Loads the details of one clip (once per language) and shows its TMDB fact. */
	private _load(clip: Clip): Promise<MovieDetails | undefined> {
		const language = this._lang();
		const key = `${clip.id}:${language}`;

		if (!this._loading.has(key)) {
			this._loading.set(
				key,
				this._details
					.load('movie', clip.id, language)
					.then((details) => {
						this.details.update((all) => ({ ...all, [clip.id]: details }));
						this._facts.setStats(
							{ id: clip.id, title: details.title, originalTitle: details.originalTitle, year: details.year, language },
							details,
						);

						return details;
					})
					.catch(() => undefined),
			);
		}

		return this._loading.get(key)!;
	}

	/** The trailer that fills the screen gets its player, its facts and, after a moment, a place among the seen. */
	private _activate(index: number) {
		const clip = this.clips()[index];

		if (!clip || (index === this._active && clip.id === this._activeId)) {
			return;
		}

		this._active = index;
		this._activeId = clip.id;
		this._feed.ensure(index);
		this._mount(clip);
		clearTimeout(this._seenTimer);
		this._seenTimer = setTimeout(() => this._feed.markSeen(clip.id), SEEN_AFTER);

		void this._load(clip).then((details) =>
			this._facts.loadWeb({
				id: clip.id,
				title: details?.title || clip.title,
				originalTitle: details?.originalTitle || clip.title,
				year: details?.year ?? clip.year,
				language: this._lang(),
			}),
		);
	}

	/** Replace the player with one for this trailer, inside its slide. */
	private _mount(clip: Clip) {
		this._destroyPlayer();
		const mounted = ++this._mounted;
		const slide = this._host.nativeElement.querySelector(`[data-slide][data-index="${this.clips().indexOf(clip)}"]`);
		const holder = slide?.querySelector<HTMLElement>('[data-yt]');

		if (!holder) {
			return;
		}

		loadYoutube().then(
			(yt) => {
				if (mounted !== this._mounted) {
					return;
				}

				const target = document.createElement('div');
				holder.appendChild(target);
				this._player = new yt.Player(target, {
					videoId: clip.trailer,
					playerVars: {
						autoplay: 1,
						mute: this.muted() ? 1 : 0,
						controls: 0,
						playsinline: 1,
						rel: 0,
						fs: 0,
						disablekb: 1,
						iv_load_policy: 3,
						origin: window.location.origin,
					},
					events: {
						onReady: (event) => {
							if (mounted === this._mounted) {
								event.target.playVideo();
							}
						},
						onStateChange: (event) => {
							if (mounted !== this._mounted) {
								return;
							}

							if (event.data === YT_PLAYING) {
								this.playingId.set(clip.id);
							} else if (event.data === YT_ENDED) {
								this._next(event.target);
							}
						},
						// Not embeddable, removed or private: the trailer leaves the feed.
						onError: () => {
							if (mounted === this._mounted) {
								this._feed.drop(clip.id);
							}
						},
						// Sound without a tap is refused on some browsers: start again muted.
						onAutoplayBlocked: (event) => {
							this.muted.set(true);
							event.target.mute();
							event.target.playVideo();
						},
					},
				});
			},
			() => undefined,
		);
	}

	private _destroyPlayer() {
		this._mounted++;
		this.playingId.set(null);

		try {
			this._player?.destroy();
		} catch {
			// The player may already be gone.
		}

		this._player = undefined;
	}

	/** After a trailer ends, go to the next one; at the end of the feed it plays again. */
	private _next(player: YtPlayer) {
		const next = this._host.nativeElement.querySelector(`[data-slide][data-index="${this._active + 1}"]`);

		if (next) {
			next.scrollIntoView({ behavior: 'smooth' });
		} else {
			player.playVideo();
		}
	}

	protected toggleMute() {
		this.muted.update((value) => !value);

		if (this.muted()) {
			this._player?.mute();
		} else {
			this._player?.unMute();
		}
	}

	protected togglePlay() {
		if (Date.now() - this._swipedAt < 400 || !this._player) {
			return;
		}

		if (this._player.getPlayerState() === YT_PLAYING) {
			this._player.pauseVideo();
		} else {
			this._player.playVideo();
		}
	}

	protected ref(clip: Clip): MovieRef {
		return { id: clip.id, type: 'movie', title: this.title(clip), poster: clip.poster, year: clip.year };
	}

	protected status(clip: Clip): LibraryStatus | null {
		return this._library.item({ id: clip.id, type: 'movie' })?.status ?? null;
	}

	protected liked(clip: Clip): boolean {
		return this._library.item({ id: clip.id, type: 'movie' })?.reaction === 'like';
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
		this.notice.set({ id: clip.id, text, side });
		this._noticeTimer = setTimeout(() => this.notice.set(null), 1600);
	}
}
