import { computed, effect, inject, Service, signal, untracked } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { LibraryItem, LibraryService, MediaType } from '../library/library.service';
import { TMDB_IMAGES, tmdbGet, tmdbLanguage } from '../tmdb/tmdb';

/** Why a title is suggested; the page turns it into a sentence. */
export type RecommendationReason =
	| { kind: 'title'; title: string; how: 'loved' | 'liked' | 'watched' | 'want' }
	| { kind: 'person'; name: string; role: 'director' | 'writer' }
	| { kind: 'tags'; tags: string[] };

export interface Recommendation {
	id: number;
	type: MediaType;
	title: string;
	year: number | null;
	poster: string;
	overview: string;
	rating: number | null;
	score: number;
	reason: RecommendationReason | null;
}

interface TmdbResult {
	id: number;
	title?: string;
	name?: string;
	release_date?: string;
	first_air_date?: string;
	poster_path?: string | null;
	overview?: string;
	vote_average?: number;
	vote_count?: number;
}

interface TmdbSeed {
	recommendations?: { results?: TmdbResult[] };
	keywords?: { keywords?: { id: number; name: string }[]; results?: { id: number; name: string }[] };
	credits?: { crew?: { id: number; name: string; job?: string }[] };
	created_by?: { id: number; name: string }[];
}

interface Signals {
	item: LibraryItem;
	weight: number;
	data: TmdbSeed;
}

const SEEDS = 5;
/** How much a title in the library says about taste: love counts most, a bare want to watch least. */
function weightOf(item: LibraryItem): number {
	return item.reaction === 'super' ? 3 : item.reaction === 'like' ? 2 : item.status === 'watched' ? 1 : 0.6;
}

/**
 * Suggestions from taste: the titles the user watched, liked or loved, and what TMDB knows about
 * them (similar titles, the same directors and writers, the same tags). The ranking is plain
 * weighted counting in the browser; there is no model or extra service behind it.
 */
@Service()
export class RecommendationsService {
	private readonly _library = inject(LibraryService);
	private readonly _auth = inject(AuthService);
	private readonly _seedData = new Map<string, Promise<TmdbSeed>>();
	private _lastSignature = '';
	/** Identifies the latest refresh; an older one that finishes later changes nothing. */
	private _run = 0;

	readonly list = signal<Recommendation[]>([]);
	/** True while the first suggestions are loading. */
	readonly loading = signal(false);
	/** True when the list comes from the user's own library, not the sample catalog. */
	readonly personal = signal(false);

	/** Only the account id counts: a token refresh publishes a new user object with the same id. */
	private readonly _accountId = computed(() => this._auth.user()?.id ?? null);

	constructor() {
		// Suggestions belong to one account: a different user (or none) starts from nothing.
		effect(() => {
			this._accountId();
			untracked(() => {
				this._run++;
				this._lastSignature = '';
				this.list.set([]);
				this.personal.set(false);
				this.loading.set(false);
			});
		});
	}

	/** Rebuild the list when the library or the app language changed since the last call. */
	async refresh(language: string) {
		const seeds = this._library
			.all()
			.filter((item) => item.status || item.reaction)
			.map((item) => ({ item, weight: weightOf(item) }))
			.sort((a, b) => b.weight - a.weight || b.item.updatedAt - a.item.updatedAt)
			.slice(0, SEEDS);
		// Titles already in the library are left out of the result, so they are part of what it depends on.
		const owned = [...this._library.owned()].sort().join(',');
		const signature = `${language}|${seeds.map(({ item, weight }) => `${item.type}-${item.id}:${weight}`).join(',')}|${owned}`;

		if (signature === this._lastSignature) {
			return;
		}

		this._lastSignature = signature;
		const run = ++this._run;

		if (!seeds.length) {
			this.list.set([]);
			this.personal.set(false);
			// An earlier refresh may still be pending; it is no longer current and cannot clear this.
			this.loading.set(false);
			return;
		}

		this.loading.set(true);

		try {
			const loaded = await Promise.all(
				seeds.map(async ({ item, weight }) => ({ item, weight, data: await this._seed(item, language) })),
			);

			if (run !== this._run) {
				return;
			}

			const { list, incomplete } = await this._rank(loaded, language);

			if (run === this._run) {
				this.list.set(list);
				this.personal.set(list.length > 0);

				// A failed lookup keeps what was found but is tried again on the next visit.
				if (incomplete) {
					this._lastSignature = '';
				}
			}
		} catch {
			// TMDB unreachable: the page keeps showing the sample list, and the next visit tries again.
			if (run === this._run) {
				this._lastSignature = '';
			}
		} finally {
			if (run === this._run) {
				this.loading.set(false);
			}
		}
	}

	private _seed(item: LibraryItem, language: string): Promise<TmdbSeed> {
		const key = `${item.type}-${item.id}:${language}`;
		let request = this._seedData.get(key);

		if (!request) {
			request = tmdbGet<TmdbSeed>(`/${item.type}/${item.id}`, {
				language: tmdbLanguage(language),
				append_to_response: 'keywords,credits,recommendations',
			});
			request.catch(() => this._seedData.delete(key));
			this._seedData.set(key, request);
		}

		return request;
	}

	private async _rank(seeds: Signals[], language: string): Promise<{ list: Recommendation[]; incomplete: boolean }> {
		let incomplete = false;
		const candidates = new Map<string, Recommendation>();
		const owned = this._library.owned();

		const add = (result: TmdbResult, type: MediaType, score: number, reason: RecommendationReason) => {
			const key = `${type}-${result.id}`;

			if (owned.has(key) || !result.poster_path) {
				return;
			}

			const date = (type === 'tv' ? result.first_air_date : result.release_date) ?? '';
			const existing = candidates.get(key);

			if (existing) {
				if (score > existing.score) {
					existing.reason = reason;
				}

				existing.score += score;
				return;
			}

			candidates.set(key, {
				id: result.id,
				type,
				title: result.title ?? result.name ?? '',
				year: date ? Number(date.slice(0, 4)) || null : null,
				poster: `${TMDB_IMAGES}w185${result.poster_path}`,
				overview: result.overview ?? '',
				rating: result.vote_average ? Math.round(result.vote_average * 10) / 10 : null,
				score: score + (result.vote_average ?? 0) / 20,
				reason,
			});
		};

		const people = new Map<number, { name: string; role: 'director' | 'writer'; weight: number }>();
		const tags = new Map<number, { name: string; weight: number }>();

		for (const { item, weight, data } of seeds) {
			for (const result of data.recommendations?.results?.slice(0, 8) ?? []) {
				add(result, item.type, weight, {
					kind: 'title',
					title: item.title,
					how: item.reaction === 'super' ? 'loved' : item.reaction === 'like' ? 'liked' : item.status === 'watched' ? 'watched' : 'want',
				});
			}

			for (const person of data.credits?.crew ?? []) {
				const role = person.job === 'Director' ? 'director' : ['Screenplay', 'Writer', 'Story'].includes(person.job ?? '') ? 'writer' : null;

				if (role) {
					const current = people.get(person.id);
					people.set(person.id, { name: person.name, role, weight: (current?.weight ?? 0) + weight });
				}
			}

			for (const person of data.created_by ?? []) {
				const current = people.get(person.id);
				people.set(person.id, { name: person.name, role: 'writer', weight: (current?.weight ?? 0) + weight });
			}

			for (const tag of data.keywords?.keywords ?? data.keywords?.results ?? []) {
				const current = tags.get(tag.id);
				tags.set(tag.id, { name: tag.name, weight: (current?.weight ?? 0) + weight });
			}
		}

		const topPeople = [...people.entries()].sort((a, b) => b[1].weight - a[1].weight).slice(0, 2);
		// A tag shared by several liked titles says more than one a single title has.
		const topTags = [...tags.entries()].filter(([, tag]) => tag.weight >= 2).sort((a, b) => b[1].weight - a[1].weight).slice(0, 3);
		const params = { language: tmdbLanguage(language), sort_by: 'vote_count.desc', 'vote_count.gte': '300' };
		const discover = (extra: Record<string, string>) =>
			tmdbGet<{ results?: TmdbResult[] }>('/discover/movie', { ...params, ...extra }).then(
				(response) => response.results?.slice(0, 8) ?? [],
				() => {
					incomplete = true;

					return [] as TmdbResult[];
				},
			);

		const [byPerson, byTags] = await Promise.all([
			Promise.all(topPeople.map(([id]) => discover({ with_people: String(id) }))),
			topTags.length ? discover({ with_keywords: topTags.map(([id]) => id).join('|') }) : Promise.resolve([]),
		]);

		topPeople.forEach(([, person], index) => {
			for (const result of byPerson[index]) {
				add(result, 'movie', person.weight * 0.8, { kind: 'person', name: person.name, role: person.role });
			}
		});

		const tagNames = topTags.map(([, tag]) => tag.name);
		const tagWeight = topTags.reduce((sum, [, tag]) => sum + tag.weight, 0) * 0.3;

		for (const result of byTags) {
			add(result, 'movie', tagWeight, { kind: 'tags', tags: tagNames.slice(0, 3) });
		}

		return { list: [...candidates.values()].sort((a, b) => b.score - a.score).slice(0, 40), incomplete };
	}
}
