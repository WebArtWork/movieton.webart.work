import type { PosterTone } from '../../shared/sample-movies';
import COUNTS from './worlds.counts.json';

/** The kinds of stories a world is told in. */
export type WorldKind = 'movies' | 'series' | 'books' | 'comics' | 'games';

/** The order the tags show in. */
export const WORLD_KINDS: readonly WorldKind[] = ['movies', 'series', 'books', 'comics', 'games'];

/** How many titles of a kind a world has, or `null` where there is no count to show. */
export type WorldCount = number | null;

export interface World {
	/** URL part: `/world/<slug>`. */
	slug: string;
	name: string;
	/** One line on what the world holds, in the app's two languages. */
	blurb: { en: string; ua: string };
	/**
	 * The kinds that show as a tag without a number: books, comics and games have no source to count from.
	 * Movies and series are counted from TMDB (`worlds.counts.json`, made by `tools/worlds/count-worlds.mjs`).
	 */
	extras: readonly WorldKind[];
	/** A title whose poster stands for the world; none for a world without a film or show. */
	cover: { type: 'movie' | 'tv'; id: number } | null;
	tone: PosterTone;
}

/**
 * Worlds with many films, series, books, comics or games, curated by hand: TMDB has no link between a
 * film and a book, so which entries belong to a world lives here (and later in each world's own file).
 * The first ten are the first batch; the order is the order of the list.
 */
export const WORLDS: readonly World[] = [
	{ slug: 'middle-earth', name: 'Middle-earth', blurb: { en: "Tolkien's world: The Hobbit, The Lord of the Rings and The Rings of Power.", ua: 'Світ Толкіна: Гобіт, Володар перснів і Персні влади.' }, extras: ['books', 'games'], cover: { type: 'movie', id: 120 }, tone: 'c' },
	{ slug: 'marvel', name: 'Marvel', blurb: { en: 'Films and shows that connect into one story, and decades of comics.', ua: 'Фільми й серіали, що складаються в одну історію, і десятиліття коміксів.' }, extras: ['comics', 'games'], cover: { type: 'movie', id: 299534 }, tone: 'a' },
	{ slug: 'dc', name: 'DC', blurb: { en: 'Batman, Superman and the rest of the heroes, in films, series and comics.', ua: 'Бетмен, Супермен та інші герої у фільмах, серіалах і коміксах.' }, extras: ['comics', 'games'], cover: { type: 'movie', id: 155 }, tone: 'd' },
	{ slug: 'star-wars', name: 'Star Wars', blurb: { en: 'Three film trilogies, live-action and animated series, novels and comics.', ua: 'Три трилогії, ігрові й анімаційні серіали, романи та комікси.' }, extras: ['books', 'comics', 'games'], cover: { type: 'movie', id: 11 }, tone: 'b' },
	{ slug: 'wizarding-world', name: 'Wizarding World', blurb: { en: 'Harry Potter and Fantastic Beasts, from the seven novels to the films.', ua: 'Гаррі Поттер і Фантастичні звірі: від семи романів до фільмів.' }, extras: ['books', 'games'], cover: { type: 'movie', id: 671 }, tone: 'c' },
	{ slug: 'westeros', name: 'Westeros', blurb: { en: 'Game of Thrones, House of the Dragon and the novels they come from.', ua: 'Гра престолів, Дім дракона та романи, за якими їх зняли.' }, extras: ['books', 'games'], cover: { type: 'tv', id: 1399 }, tone: 'd' },
	{ slug: 'star-trek', name: 'Star Trek', blurb: { en: 'Six decades of series and films across several timelines.', ua: 'Шість десятиліть серіалів і фільмів у кількох часових лініях.' }, extras: ['books', 'comics', 'games'], cover: { type: 'movie', id: 13475 }, tone: 'a' },
	{ slug: 'the-walking-dead', name: 'The Walking Dead', blurb: { en: 'The main show, its spin-offs and the comic where it all began.', ua: 'Головний серіал, його спінофи та комікс, з якого все почалося.' }, extras: ['comics', 'games'], cover: { type: 'tv', id: 1402 }, tone: 'd' },
	{ slug: 'dune', name: 'Dune', blurb: { en: 'The films, the series and the novels of the desert planet.', ua: 'Фільми, серіал і романи про пустельну планету.' }, extras: ['books', 'games'], cover: { type: 'movie', id: 438631 }, tone: 'c' },
	{ slug: 'the-witcher', name: 'The Witcher', blurb: { en: 'The series, the games and the books about Geralt of Rivia.', ua: 'Серіал, ігри та книги про Геральта з Рівії.' }, extras: ['books', 'games'], cover: { type: 'tv', id: 71912 }, tone: 'b' },
	{ slug: 'alien-predator', name: 'Alien and Predator', blurb: { en: 'Two monster franchises that cross over, in films, series, comics and games.', ua: 'Дві франшизи про монстрів, що перетинаються, у фільмах, серіалах, коміксах та іграх.' }, extras: ['books', 'comics', 'games'], cover: { type: 'movie', id: 348 }, tone: 'a' },
	{ slug: 'the-matrix', name: 'The Matrix', blurb: { en: 'The film saga, the animated shorts, comics and games.', ua: 'Кіносага, анімаційні короткометражки, комікси та ігри.' }, extras: ['comics', 'games'], cover: { type: 'movie', id: 603 }, tone: 'a' },
	{ slug: 'terminator', name: 'Terminator', blurb: { en: 'Machines against people across films, a series, comics and games.', ua: 'Машини проти людей у фільмах, серіалі, коміксах та іграх.' }, extras: ['comics', 'games'], cover: { type: 'movie', id: 280 }, tone: 'd' },
	{ slug: 'planet-of-the-apes', name: 'Planet of the Apes', blurb: { en: 'The original films, the reboot trilogy and the new sequels.', ua: 'Оригінальні фільми, трилогія-перезапуск і нові продовження.' }, extras: ['books', 'comics'], cover: { type: 'movie', id: 871 }, tone: 'c' },
	{ slug: 'resident-evil', name: 'Resident Evil', blurb: { en: 'The Capcom games, the films, the Netflix series and the animated films.', ua: 'Ігри Capcom, фільми, серіал Netflix і анімаційні фільми.' }, extras: ['books', 'comics', 'games'], cover: { type: 'movie', id: 1576 }, tone: 'd' },
	{ slug: 'underworld', name: 'Underworld', blurb: { en: 'The war between vampires and werewolves, across five films.', ua: 'Війна вампірів і перевертнів у п’яти фільмах.' }, extras: ['comics'], cover: { type: 'movie', id: 277 }, tone: 'a' },
	{ slug: 'james-bond', name: 'James Bond', blurb: { en: 'Six actors and over twenty films, from Dr. No to today.', ua: 'Шість акторів і понад двадцять фільмів, від «Доктора Но» до наших днів.' }, extras: ['books', 'comics', 'games'], cover: { type: 'movie', id: 658 }, tone: 'b' },
	{ slug: 'fast-furious', name: 'Fast & Furious', blurb: { en: 'Street racing that grew into a global film saga, with a confusing order.', ua: 'Вуличні перегони, що виросли у світову кіносагу із заплутаним порядком.' }, extras: ['games'], cover: { type: 'movie', id: 13804 }, tone: 'a' },
	{ slug: 'mission-impossible', name: 'Mission: Impossible', blurb: { en: 'Ethan Hunt and the IMF, from the 1966 series to the latest films.', ua: 'Ітан Гант і IMF, від серіалу 1966 року до нових фільмів.' }, extras: ['games'], cover: { type: 'movie', id: 954 }, tone: 'c' },
	{ slug: 'jurassic-park', name: 'Jurassic Park', blurb: { en: 'Dinosaurs on the loose in films, series, novels and games.', ua: 'Динозаври на волі у фільмах, серіалах, романах та іграх.' }, extras: ['books', 'comics', 'games'], cover: { type: 'movie', id: 329 }, tone: 'c' },
	{ slug: 'john-wick', name: 'John Wick', blurb: { en: 'The films, a spin-off series and the secret world of assassins.', ua: 'Фільми, серіал-спінофф і таємний світ найманих убивць.' }, extras: ['comics', 'games'], cover: { type: 'movie', id: 245891 }, tone: 'd' },
	{ slug: 'halo', name: 'Halo', blurb: { en: 'The game series, the TV show, novels and comics.', ua: 'Серія ігор, телесеріал, романи та комікси.' }, extras: ['books', 'comics', 'games'], cover: { type: 'tv', id: 52814 }, tone: 'b' },
	{ slug: 'mortal-kombat', name: 'Mortal Kombat', blurb: { en: 'The fighting games, the films, the series and the comics.', ua: 'Ігри-файтинги, фільми, серіали та комікси.' }, extras: ['comics', 'games'], cover: { type: 'movie', id: 460465 }, tone: 'd' },
];

/** The kinds a world has, in tag order: movies and series with their TMDB counts, the rest without one. */
export function worldTags(world: World): { kind: WorldKind; count: WorldCount }[] {
	const counted = (COUNTS.counts as Record<string, { movies: number; series: number } | undefined>)[world.slug];

	return WORLD_KINDS.flatMap<{ kind: WorldKind; count: WorldCount }>((kind) => {
		if (counted && (kind === 'movies' || kind === 'series')) {
			return counted[kind] > 0 ? [{ kind, count: counted[kind] }] : [];
		}

		return world.extras.includes(kind) ? [{ kind, count: null }] : [];
	});
}

export function worldBySlug(slug: string | null): World | undefined {
	return WORLDS.find((world) => world.slug === slug);
}
