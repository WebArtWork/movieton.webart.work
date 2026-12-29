/** The few parts of the YouTube IFrame Player API that Shorts uses. */
export interface YtPlayer {
	playVideo(): void;
	pauseVideo(): void;
	mute(): void;
	unMute(): void;
	getPlayerState(): number;
	destroy(): void;
}

interface YtPlayerEvent {
	target: YtPlayer;
	data: number;
}

interface YtNamespace {
	Player: new (
		element: HTMLElement,
		options: {
			videoId: string;
			host?: string;
			playerVars?: Record<string, string | number>;
			events?: {
				onReady?: (event: YtPlayerEvent) => void;
				onStateChange?: (event: YtPlayerEvent) => void;
				onError?: (event: YtPlayerEvent) => void;
				onAutoplayBlocked?: (event: YtPlayerEvent) => void;
			};
		},
	) => YtPlayer;
}

/** `YT.PlayerState` values. */
export const YT_ENDED = 0;
export const YT_PLAYING = 1;

declare global {
	interface Window {
		YT?: YtNamespace;
		onYouTubeIframeAPIReady?: () => void;
	}
}

let loading: Promise<YtNamespace> | null = null;

/** Load the YouTube IFrame API script once and resolve with its `YT` namespace. */
export function loadYoutube(): Promise<YtNamespace> {
	if (window.YT?.Player) {
		return Promise.resolve(window.YT);
	}

	loading ??= new Promise<YtNamespace>((resolve, reject) => {
		const previous = window.onYouTubeIframeAPIReady;

		window.onYouTubeIframeAPIReady = () => {
			previous?.();
			resolve(window.YT!);
		};

		const script = document.createElement('script');
		script.src = 'https://www.youtube.com/iframe_api';
		script.async = true;
		script.onerror = () => {
			loading = null;
			script.remove();
			reject(new Error('youtube-script'));
		};
		document.head.appendChild(script);
	});

	return loading;
}
