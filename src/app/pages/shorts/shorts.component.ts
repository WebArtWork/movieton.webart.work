import { isPlatformBrowser } from '@angular/common';
import {
	afterNextRender,
	Component,
	DestroyRef,
	ElementRef,
	inject,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { sampleMovies } from '../../shared/sample-movies';

/** Free portrait stock clips from Pexels (hotlinked), standing in for movie clips. */
const VIDEOS: Record<string, string> = {
	Interstellar: 'https://videos.pexels.com/video-files/39054455/16618522_720_1280_30fps.mp4',
	Contact: 'https://videos.pexels.com/video-files/27638338/12191401_720_1280_25fps.mp4',
	Gravity: 'https://videos.pexels.com/video-files/36362323/15422439_720_1280_30fps.mp4',
	Arrival: 'https://videos.pexels.com/video-files/36637656/15533123_540_960_60fps.mp4',
};

/**
 * Preview of the Shorts feed: one clip per screen, swipe or scroll to the next.
 * The feed fills the page under the topbar. The action rail sits beside the video, not on it.
 */
@Component({
	imports: [TranslateDirective],
	templateUrl: './shorts.component.html',
	host: { class: 'fixed inset-x-0 bottom-0 top-[var(--topbar-h,4.25rem)] z-30 block bg-[var(--c-bg-primary)]' },
})
export class ShortsComponent {
	private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

	protected readonly clips = sampleMovies('Interstellar', 'Contact', 'Gravity', 'Arrival').map((movie) => ({
		...movie,
		video: VIDEOS[movie.title],
	}));
	protected readonly muted = signal(true);
	protected readonly liked = signal<ReadonlySet<string>>(new Set());
	protected readonly saved = signal<ReadonlySet<string>>(new Set());

	constructor() {
		if (!this._isBrowser) {
			return;
		}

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
