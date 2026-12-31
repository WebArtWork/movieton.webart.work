import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { tmdbGet, tmdbLanguage } from '../tmdb/tmdb';
import type { LibraryItem } from './library.service';

export interface TitleSummary {
	overview: string;
	rating: number | null;
}

interface CacheEntry extends TitleSummary {
	at: number;
}

const STORAGE_KEY = 'movieton.library.details.v1';
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 600;

/**
 * Description and rating for saved titles. The library stores only what is needed to list a title (name,
 * year, poster), so Want to watch and Watched ask TMDB for the rest, once per title and language, and keep
 * the answer on the device for 30 days. The rows then look like the ones in For you.
 */
@Service()
export class LibraryDetailsService {
	private readonly _browser = isPlatformBrowser(inject(PLATFORM_ID));
	private readonly _cache = new Map<string, CacheEntry>(this._read());
	private readonly _pending = new Set<string>();
	private readonly _version = signal(0);

	/** The summary of a title when it is known; reading it inside a template re-runs when it arrives. */
	summary(item: Pick<LibraryItem, 'id' | 'type'>, language: string): TitleSummary | null {
		this._version();

		return this._cache.get(this._key(item, language)) ?? null;
	}

	/** Fetches the summaries that are missing, a few at a time. */
	async ensure(items: readonly Pick<LibraryItem, 'id' | 'type'>[], language: string) {
		const missing = items.filter((item) => this._needs(this._key(item, language)));

		for (let i = 0; i < missing.length; i += 4) {
			await Promise.all(missing.slice(i, i + 4).map((item) => this._load(item, language)));
		}
	}

	private async _load(item: Pick<LibraryItem, 'id' | 'type'>, language: string) {
		const key = this._key(item, language);

		// asked again here: an overlapping call may have taken this title since the list was made
		if (!this._needs(key)) {
			return;
		}

		this._pending.add(key);

		try {
			const data = await tmdbGet<{ overview?: string; vote_average?: number }>(`/${item.type}/${item.id}`, {
				language: tmdbLanguage(language),
			});

			this._cache.set(key, {
				overview: data.overview ?? '',
				rating: data.vote_average ? Math.round(data.vote_average * 10) / 10 : null,
				at: Date.now(),
			});
			this._version.update((n) => n + 1);
			this._write();
		} catch {
			// Offline or no key: the row shows without the extras and asks again next time.
		} finally {
			this._pending.delete(key);
		}
	}

	private _needs(key: string) {
		const known = this._cache.get(key);

		return !this._pending.has(key) && (!known || Date.now() - known.at > MAX_AGE);
	}

	private _key(item: Pick<LibraryItem, 'id' | 'type'>, language: string) {
		return `${language}:${item.type}-${item.id}`;
	}

	private _read(): [string, CacheEntry][] {
		if (!this._browser) {
			return [];
		}

		try {
			const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;

			return Array.isArray(raw) ? (raw as [string, CacheEntry][]) : [];
		} catch {
			return [];
		}
	}

	private _write() {
		if (!this._browser) {
			return;
		}

		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify([...this._cache].slice(-MAX_ENTRIES)));
		} catch {
			// Storage full or blocked: the cache stays in memory for this visit.
		}
	}
}
