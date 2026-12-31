/**
 * Counts the released films and series of each world from TMDB (`node tools/worlds/count-worlds.mjs`),
 * following the sources in `world-sources.mjs`, and writes `src/app/feature/worlds/worlds.counts.json`.
 * Pass `--verbose` to list every title that was counted, to review what a world includes.
 * Pass `--catalog` to refresh the released films, series, and principal cast used by world guides.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { WORLD_SOURCES } from './world-sources.mjs';

const root = new URL('../../', import.meta.url);
const key = /tmdb:\s*\{\s*key:\s*'([^']+)'/.exec(readFileSync(new URL('src/environments/environment.prod.ts', root), 'utf8'))[1];
const verbose = process.argv.includes('--verbose');
const writeCatalog = process.argv.includes('--catalog');
const today = new Date().toISOString().slice(0, 10);
const cache = new Map();
const get = async (path) => {
	if (!cache.has(path)) {
		cache.set(path, fetch('https://api.themoviedb.org/3' + path, { headers: { Authorization: 'Bearer ' + key } }).then((response) => {
			if (!response.ok) throw new Error(`TMDB returned ${response.status} for ${path}`);
			return response.json();
		}));
	}

	return cache.get(path);
};
const q = encodeURIComponent;
const missing = [];
const unresolved = [];

async function discover(type, keyword) {
	const items = [];
	const field = type === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte';
	// feature length films and scripted series only: no shorts, making-of reels or podcasts
	const only = type === 'movie' ? '&with_runtime.gte=45' : '&with_type=2|4';

	for (let page = 1; page <= 10; page++) {
		const d = await get(`/discover/${type}?with_keywords=${keyword}&${field}=${today}${only}&page=${page}`);
		items.push(...(d.results ?? []));

		if (page >= (d.total_pages ?? 1)) {
			break;
		}
	}

	return items;
}

const out = {};
const catalog = {};

for (const [slug, s] of Object.entries(WORLD_SOURCES)) {
	const movies = new Map();
	const series = new Map();

	const add = (map, id, title, released, applyExclusions = true) => {
		if (released && (!applyExclusions || !s.exclude?.test(title))) {
			map.set(id, { id, title, released });
		}
	};

	for (const name of s.collections ?? []) {
		const hit = name.startsWith('#') ? { id: name.slice(1) } : (await get('/search/collection?query=' + q(name))).results?.[0];

		if (!hit) {
			unresolved.push(`${slug}: collection ${name}`);
			continue;
		}

		for (const part of (await get('/collection/' + hit.id)).parts ?? []) {
			if (part.release_date && part.release_date <= today) {
				add(movies, part.id, part.title, part.release_date);
			}
		}
	}

	for (const kw of s.movieKeywords ?? []) {
		for (const m of await discover('movie', kw)) {
			add(movies, m.id, m.title, m.release_date);
		}
	}

	for (const kw of s.tvKeywords ?? []) {
		for (const t of await discover('tv', kw)) {
			add(series, t.id, t.name, t.first_air_date);
		}
	}

	for (const entry of s.movies ?? []) {
		const m = /^(.*) \((\d{4})\)$/.exec(entry);
		const hit = (await get(`/search/movie?query=${q(m[1])}&year=${m[2]}`)).results?.[0];

		if (hit?.release_date && hit.release_date <= today) {
			add(movies, hit.id, hit.title, hit.release_date, false);
		} else {
			missing.push(`${slug}: movie ${entry}${hit ? ' (not released yet)' : ''}`);
		}
	}

	for (const name of s.tv ?? []) {
		const hit = name.startsWith('#') ? await get('/tv/' + name.slice(1)) : (await get('/search/tv?query=' + q(name))).results?.[0];

		if (hit?.first_air_date && hit.first_air_date <= today) {
			add(series, hit.id, hit.name, hit.first_air_date, false);
		} else {
			missing.push(`${slug}: series ${name}${hit ? ' (not aired yet)' : ''}`);
		}
	}

	out[slug] = { movies: movies.size, series: series.size };
	catalog[slug] = { movies: [...movies.values()], series: [...series.values()] };
	console.log(slug.padEnd(20), 'movies', String(movies.size).padStart(3), ' series', String(series.size).padStart(3));

	if (verbose) {
		const labels = (items) => [...items.values()].map(({ title, released }) => `${title} (${released.slice(0, 4)})`);
		console.log('   M:', labels(movies).join('; '));
		console.log('   S:', labels(series).join('; '));
	}
}

if (missing.length) {
	console.log('\nNot counted:\n  ' + missing.join('\n  '));
}

if (unresolved.length) {
	// a partial result must not replace the saved counts or catalog
	throw new Error('Collections not found on TMDB:\n  ' + unresolved.join('\n  '));
}

if (writeCatalog) {
	const titles = Object.values(catalog).flatMap(({ movies, series }) => [
		...movies.map((title) => ({ title, type: 'movie' })),
		...series.map((title) => ({ title, type: 'tv' })),
	]);

	// Reuse cached responses when a title belongs to more than one world.
	for (let index = 0; index < titles.length; index += 8) {
		await Promise.all(titles.slice(index, index + 8).map(async ({ title, type }) => {
			const { cast = [] } = await get(`/${type}/${title.id}/credits`);
			title.cast = cast
				.filter(({ character }) => character && !/^(self|himself|herself|themselves)\b/i.test(character.trim()))
				.slice(0, 4)
				.map(({ name, character, profile_path }) => ({
					name,
					character: character.trim(),
					...(profile_path ? { profilePath: profile_path } : {}),
				}));
		}));
	}
	writeFileSync(new URL('src/app/feature/worlds/world-releases.json', root), JSON.stringify(catalog, null, '\t') + '\n');
} else {
	writeFileSync(new URL('src/app/feature/worlds/worlds.counts.json', root), JSON.stringify({ updated: today, counts: out }, null, '\t') + '\n');
}
