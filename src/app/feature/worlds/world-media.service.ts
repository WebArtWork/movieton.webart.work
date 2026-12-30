import { inject, Service, signal } from '@angular/core';
import { LanguageService } from '@wawjs/ngx-translate';
import { tmdbGet, tmdbLanguage } from '../tmdb/tmdb';

export interface WorldMedia {
	overview: string;
	poster: string | null;
}

interface TmdbTitle {
	overview?: string;
	poster_path?: string | null;
}

/** Poster and description of the titles of a world that are on TMDB, in the app language, kept for the visit. */
@Service()
export class WorldMediaService {
	private readonly _language = inject(LanguageService);
	private readonly _asked = new Set<string>();

	readonly media = signal<Record<string, WorldMedia>>({});

	async ensure(items: readonly { type: 'movie' | 'tv'; id: number }[]) {
		const language = tmdbLanguage(this._language.language());
		const batchSize = 8;

		for (let offset = 0; offset < items.length; offset += batchSize) {
			await Promise.all(items.slice(offset, offset + batchSize).map(async ({ type, id }) => {
				const key = `${language}:${type}:${id}`;

				if (this._asked.has(key)) {
					return;
				}

				this._asked.add(key);

				try {
					const data = await tmdbGet<TmdbTitle>(`/${type}/${id}`, { language });

					this.media.update((all) => ({ ...all, [key]: { overview: data.overview ?? '', poster: data.poster_path ?? null } }));
				} catch {
					this._asked.delete(key);
				}
			}));
		}
	}

	get(type: 'movie' | 'tv', id: number): WorldMedia | undefined {
		return this.media()[`${tmdbLanguage(this._language.language())}:${type}:${id}`];
	}
}
