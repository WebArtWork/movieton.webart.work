import { environment } from '../../../environments/environment';

const TMDB = 'https://api.themoviedb.org/3';

/** Base URL for TMDB images; add a size such as `w185` and the image path. */
export const TMDB_IMAGES = 'https://image.tmdb.org/t/p/';

/** TMDB language for the app language code (`en` or `ua`). */
export function tmdbLanguage(language: string): string {
	return language === 'ua' ? 'uk-UA' : 'en-US';
}

/**
 * GET from the TMDB v3 API with the key from `environment` (a v4 read token goes in the
 * Authorization header, a v3 key in the query). Throws `no-key`, `not-found` or `network`.
 */
export async function tmdbGet<T>(path: string, params: Record<string, string> = {}): Promise<T> {
	const key = environment.tmdb.key;

	if (!key) {
		throw new Error('no-key');
	}

	const query = new URLSearchParams(params);
	const bearer = key.length > 40;

	if (!bearer) {
		query.set('api_key', key);
	}

	let response: Response;

	try {
		response = await fetch(`${TMDB}${path}?${query}`, bearer ? { headers: { Authorization: `Bearer ${key}` } } : undefined);
	} catch {
		throw new Error('network');
	}

	if (!response.ok) {
		throw new Error(response.status === 404 ? 'not-found' : 'network');
	}

	return (await response.json()) as T;
}
