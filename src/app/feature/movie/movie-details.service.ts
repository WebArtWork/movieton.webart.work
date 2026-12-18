import { Service } from '@angular/core';
import { TMDB_IMAGES as IMAGES, tmdbGet, tmdbLanguage } from '../tmdb/tmdb';

export type MediaType = 'movie' | 'tv';

export interface Person {
	id: number;
	name: string;
	/** Character for cast, job for crew. */
	role: string;
	photo: string;
}

export interface Provider {
	id: number;
	name: string;
	logo: string;
}

export interface WatchOptions {
	/** TMDB page with the deep links for this country. */
	link: string;
	stream: Provider[];
	rent: Provider[];
	buy: Provider[];
}

export interface RelatedTitle {
	id: number;
	type: MediaType;
	title: string;
	year: number | null;
	poster: string;
}

export interface MovieDetails {
	id: number;
	type: MediaType;
	title: string;
	originalTitle: string;
	tagline: string;
	overview: string;
	year: number | null;
	releaseDate: string;
	/** Minutes; for a show, the usual episode length. */
	runtime: number | null;
	genres: string[];
	rating: number | null;
	votes: number;
	certification: string;
	poster: string;
	backdrop: string;
	trailer: string;
	/** Directors for a movie, creators for a show. */
	directors: string[];
	writers: string[];
	cast: Person[];
	watch: WatchOptions | null;
	related: RelatedTitle[];
	originalLanguage: string;
	countries: string[];
	status: string;
	budget: number | null;
	revenue: number | null;
	seasons: number | null;
	episodes: number | null;
	imdbId: string;
}

interface TmdbPerson {
	id: number;
	name: string;
	character?: string;
	job?: string;
	department?: string;
	profile_path: string | null;
}

interface TmdbProvider {
	provider_id: number;
	provider_name: string;
	logo_path: string;
}

interface TmdbRelated {
	id: number;
	media_type?: MediaType;
	title?: string;
	name?: string;
	release_date?: string;
	first_air_date?: string;
	poster_path: string | null;
}

interface TmdbDetails {
	id: number;
	title?: string;
	name?: string;
	original_title?: string;
	original_name?: string;
	tagline?: string;
	overview?: string;
	release_date?: string;
	first_air_date?: string;
	runtime?: number;
	episode_run_time?: number[];
	genres?: { name: string }[];
	vote_average?: number;
	vote_count?: number;
	poster_path?: string | null;
	backdrop_path?: string | null;
	original_language?: string;
	production_countries?: { iso_3166_1: string; name: string }[];
	origin_country?: string[];
	status?: string;
	budget?: number;
	revenue?: number;
	number_of_seasons?: number;
	number_of_episodes?: number;
	imdb_id?: string;
	created_by?: { name: string }[];
	credits?: { cast?: TmdbPerson[]; crew?: TmdbPerson[] };
	videos?: { results?: { key: string; site: string; type: string; official?: boolean }[] };
	recommendations?: { results?: TmdbRelated[] };
	external_ids?: { imdb_id?: string };
	'watch/providers'?: {
		results?: Record<string, { link: string; flatrate?: TmdbProvider[]; rent?: TmdbProvider[]; buy?: TmdbProvider[] }>;
	};
	release_dates?: { results?: { iso_3166_1: string; release_dates: { certification: string }[] }[] };
	content_ratings?: { results?: { iso_3166_1: string; rating: string }[] };
}

/**
 * Loads one movie or show from TMDB in a single request (`append_to_response`): details, credits,
 * trailer, recommendations, where to watch (JustWatch data, which must be credited) and the age rating.
 */
@Service()
export class MovieDetailsService {
	/** Movie or show by TMDB id. `language` is the app language code (`en` or `ua`). */
	async load(type: MediaType, id: number, language: string): Promise<MovieDetails> {
		const region = language === 'ua' ? 'UA' : 'US';
		const extras =
			type === 'movie'
				? 'credits,videos,recommendations,watch/providers,release_dates'
				: 'credits,videos,recommendations,watch/providers,content_ratings,external_ids';
		const data = await tmdbGet<TmdbDetails>(`/${type}/${id}`, {
			append_to_response: extras,
			language: tmdbLanguage(language),
			// Trailers are often only in English; take both.
			include_video_language: language === 'ua' ? 'uk,en' : 'en',
		});

		return this._map(type, data, region);
	}

	private _map(type: MediaType, data: TmdbDetails, region: string): MovieDetails {
		const date = data.release_date || data.first_air_date || '';
		const crew = data.credits?.crew ?? [];
		const unique = (names: string[]) => [...new Set(names)];
		const trailer = (data.videos?.results ?? [])
			.filter((video) => video.site === 'YouTube' && (video.type === 'Trailer' || video.type === 'Teaser'))
			.sort((a, b) => Number(b.type === 'Trailer') - Number(a.type === 'Trailer') || Number(!!b.official) - Number(!!a.official))[0];
		const providers = data['watch/providers']?.results?.[region] ?? data['watch/providers']?.results?.['US'];

		return {
			id: data.id,
			type,
			title: data.title ?? data.name ?? '',
			originalTitle: data.original_title ?? data.original_name ?? '',
			tagline: data.tagline ?? '',
			overview: data.overview ?? '',
			year: date ? Number(date.slice(0, 4)) : null,
			releaseDate: date,
			runtime: data.runtime || data.episode_run_time?.[0] || null,
			genres: (data.genres ?? []).map((genre) => genre.name),
			rating: data.vote_average ? Math.round(data.vote_average * 10) / 10 : null,
			votes: data.vote_count ?? 0,
			certification: this._certification(data, region),
			poster: data.poster_path ? IMAGES + 'w342' + data.poster_path : '',
			backdrop: data.backdrop_path ? IMAGES + 'w1280' + data.backdrop_path : '',
			trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : '',
			directors:
				type === 'tv'
					? (data.created_by ?? []).map((person) => person.name)
					: unique(crew.filter((person) => person.job === 'Director').map((person) => person.name)),
			writers: unique(
				crew
					.filter((person) => person.department === 'Writing')
					.map((person) => person.name),
			).slice(0, 4),
			cast: (data.credits?.cast ?? []).slice(0, 15).map((person) => ({
				id: person.id,
				name: person.name,
				role: person.character ?? '',
				photo: person.profile_path ? IMAGES + 'w185' + person.profile_path : '',
			})),
			watch: providers
				? {
						link: providers.link,
						stream: this._providers(providers.flatrate),
						rent: this._providers(providers.rent),
						buy: this._providers(providers.buy),
					}
				: null,
			related: (data.recommendations?.results ?? []).slice(0, 12).map((item) => {
				const itemDate = item.release_date || item.first_air_date || '';

				return {
					id: item.id,
					type: item.media_type ?? type,
					title: item.title ?? item.name ?? '',
					year: itemDate ? Number(itemDate.slice(0, 4)) : null,
					poster: item.poster_path ? IMAGES + 'w185' + item.poster_path : '',
				};
			}),
			originalLanguage: data.original_language ?? '',
			countries: data.production_countries?.map((country) => country.name) ?? data.origin_country ?? [],
			status: data.status ?? '',
			budget: data.budget || null,
			revenue: data.revenue || null,
			seasons: data.number_of_seasons ?? null,
			episodes: data.number_of_episodes ?? null,
			imdbId: data.imdb_id ?? data.external_ids?.imdb_id ?? '',
		};
	}

	private _providers(list: TmdbProvider[] | undefined): Provider[] {
		return (list ?? []).map((provider) => ({
			id: provider.provider_id,
			name: provider.provider_name,
			logo: IMAGES + 'w92' + provider.logo_path,
		}));
	}

	/** Age rating for the region, falling back to the US one. */
	private _certification(data: TmdbDetails, region: string): string {
		const pick = (code: string) => {
			const movie = data.release_dates?.results
				?.find((item) => item.iso_3166_1 === code)
				?.release_dates.find((item) => item.certification)?.certification;
			const show = data.content_ratings?.results?.find((item) => item.iso_3166_1 === code)?.rating;

			return movie || show || '';
		};

		return pick(region) || pick('US');
	}
}
