import { Service } from '@angular/core';
import { MediaType } from '../movie/movie-details.service';
import { TMDB_IMAGES, tmdbGet, tmdbLanguage } from '../tmdb/tmdb';

/** One title in a person's filmography. */
export interface Credit {
	id: number;
	type: MediaType;
	title: string;
	year: number | null;
	poster: string;
	overview: string;
	rating: number | null;
	/** Character for acting roles, job for crew work. */
	role: string;
	/** Episodes played, for shows. */
	episodes: number | null;
	/** TMDB vote count, used to pick the best known titles. */
	votes: number;
}

export interface PersonDetails {
	id: number;
	name: string;
	photo: string;
	biography: string;
	knownFor: string;
	birthday: string;
	deathday: string;
	placeOfBirth: string;
	alsoKnownAs: string[];
	imdbId: string;
	instagram: string;
	/** Acting credits, or crew credits for people who do not act (directors, writers). */
	credits: Credit[];
	/** True when `credits` are crew credits. */
	crew: boolean;
}

interface TmdbCredit {
	id: number;
	media_type: MediaType;
	title?: string;
	name?: string;
	release_date?: string;
	first_air_date?: string;
	poster_path: string | null;
	overview?: string;
	vote_average?: number;
	vote_count?: number;
	character?: string;
	job?: string;
	episode_count?: number;
}

interface TmdbPerson {
	id: number;
	name: string;
	profile_path: string | null;
	biography?: string;
	known_for_department?: string;
	birthday?: string | null;
	deathday?: string | null;
	place_of_birth?: string | null;
	also_known_as?: string[];
	imdb_id?: string | null;
	combined_credits?: { cast?: TmdbCredit[]; crew?: TmdbCredit[] };
	external_ids?: { instagram_id?: string | null };
}

/** Loads a person from TMDB with their movie and TV credits in one request. */
@Service()
export class PersonService {
	async load(id: number, language: string): Promise<PersonDetails> {
		const data = await tmdbGet<TmdbPerson>(`/person/${id}`, {
			append_to_response: 'combined_credits,external_ids',
			language: tmdbLanguage(language),
		});
		let biography = data.biography ?? '';

		// Many biographies exist in English only.
		if (!biography && language !== 'en') {
			biography = (await tmdbGet<TmdbPerson>(`/person/${id}`, { language: 'en-US' }).catch(() => null))?.biography ?? '';
		}

		const cast = this._credits(data.combined_credits?.cast ?? [], 'character');
		const crew = cast.length ? [] : this._credits(data.combined_credits?.crew ?? [], 'job');

		return {
			id: data.id,
			name: data.name,
			photo: data.profile_path ? TMDB_IMAGES + 'w342' + data.profile_path : '',
			biography,
			knownFor: data.known_for_department ?? '',
			birthday: data.birthday ?? '',
			deathday: data.deathday ?? '',
			placeOfBirth: data.place_of_birth ?? '',
			alsoKnownAs: data.also_known_as ?? [],
			imdbId: data.imdb_id ?? '',
			instagram: data.external_ids?.instagram_id ?? '',
			credits: cast.length ? cast : crew,
			crew: !cast.length,
		};
	}

	/** One row per title (a show can be listed once per role), newest first, undated titles last. */
	private _credits(list: TmdbCredit[], roleField: 'character' | 'job'): Credit[] {
		const byTitle = new Map<string, Credit>();

		for (const item of list) {
			const key = item.media_type + item.id;
			const role = item[roleField] ?? '';
			const existing = byTitle.get(key);

			if (existing) {
				if (role && !existing.role.split(', ').includes(role)) {
					existing.role = existing.role ? `${existing.role}, ${role}` : role;
				}

				continue;
			}

			const date = item.release_date || item.first_air_date || '';

			byTitle.set(key, {
				id: item.id,
				type: item.media_type,
				title: item.title ?? item.name ?? '',
				year: date ? Number(date.slice(0, 4)) : null,
				poster: item.poster_path ? TMDB_IMAGES + 'w185' + item.poster_path : '',
				overview: item.overview ?? '',
				rating: item.vote_average ? Math.round(item.vote_average * 10) / 10 : null,
				role,
				episodes: item.episode_count ?? null,
				votes: item.vote_count ?? 0,
			});
		}

		return [...byTitle.values()].sort((a, b) => (b.year ?? -1) - (a.year ?? -1));
	}
}
