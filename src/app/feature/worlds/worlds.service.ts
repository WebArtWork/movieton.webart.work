import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { TMDB_IMAGES, tmdbGet } from '../tmdb/tmdb';
import { World, WORLDS } from './worlds.data';

const STORAGE_KEY = 'movieton.world-covers.v1';
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;

/**
 * Posters for the world covers. A world names the title whose poster stands for it; the poster path is
 * asked from TMDB once and kept on the device for 30 days, so the list needs no hard-coded image links.
 */
@Service()
export class WorldsService {
	private readonly _browser = isPlatformBrowser(inject(PLATFORM_ID));
	private readonly _known = new Map<string, { poster: string; at: number }>();
	private readonly _version = signal(0);
	private _started = false;

	/** The cover URL of a world, or an empty string until it is known (or when it has none). */
	cover(world: World): string {
		this._version();

		return this._known.get(world.slug)?.poster ?? '';
	}

	/**
	 * Restores the covers kept on this device and fetches the missing ones, a few at a time. Call when the
	 * list has opened in the browser and has rendered once, so hydration sees the same page as the server.
	 */
	async start() {
		if (this._started || !this._browser) {
			return;
		}

		this._started = true;

		for (const [slug, cover] of this._read()) {
			this._known.set(slug, cover);
		}

		this._version.update((n) => n + 1);
		const missing = WORLDS.filter((world) => {
			const known = this._known.get(world.slug);

			return world.cover && (!known || Date.now() - known.at > MAX_AGE);
		});

		for (let i = 0; i < missing.length; i += 6) {
			await Promise.all(missing.slice(i, i + 6).map((world) => this._load(world)));
		}
	}

	private async _load(world: World) {
		if (!world.cover) {
			return;
		}

		try {
			const data = await tmdbGet<{ poster_path?: string | null }>(`/${world.cover.type}/${world.cover.id}`);

			if (data.poster_path) {
				this._known.set(world.slug, { poster: TMDB_IMAGES + 'w342' + data.poster_path, at: Date.now() });
				this._version.update((n) => n + 1);
				this._write();
			}
		} catch {
			// Offline or no key: the card keeps its gradient.
		}
	}

	private _read(): [string, { poster: string; at: number }][] {
		if (!this._browser) {
			return [];
		}

		try {
			const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;

			return Array.isArray(raw) ? (raw as [string, { poster: string; at: number }][]) : [];
		} catch {
			return [];
		}
	}

	private _write() {
		if (!this._browser) {
			return;
		}

		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify([...this._known]));
		} catch {
			// Storage full or blocked: the covers stay in memory for this visit.
		}
	}
}
