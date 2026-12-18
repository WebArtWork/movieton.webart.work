export type PosterTone = 'a' | 'b' | 'c' | 'd';

export interface SampleMovie {
	title: string;
	year: number;
	genre: 'Sci-fi' | 'Thriller' | 'Drama';
	tone: PosterTone;
	/** How well the movie fits the sample search, in percent. */
	score: number;
	subtitles: 'English subtitles' | 'Ukrainian subtitles';
}

/** Static sample data for the preview pages. Posters are gradients, not real artwork. */
export const SAMPLE_MOVIES: SampleMovie[] = [
	{ title: 'Interstellar', year: 2014, genre: 'Sci-fi', tone: 'a', score: 94, subtitles: 'English subtitles' },
	{ title: 'Contact', year: 1997, genre: 'Sci-fi', tone: 'b', score: 81, subtitles: 'English subtitles' },
	{ title: 'Gravity', year: 2013, genre: 'Thriller', tone: 'c', score: 67, subtitles: 'Ukrainian subtitles' },
	{ title: 'Arrival', year: 2016, genre: 'Sci-fi', tone: 'd', score: 52, subtitles: 'English subtitles' },
	{ title: 'Moon', year: 2009, genre: 'Drama', tone: 'b', score: 44, subtitles: 'Ukrainian subtitles' },
	{ title: 'Sunshine', year: 2007, genre: 'Sci-fi', tone: 'a', score: 38, subtitles: 'English subtitles' },
];

export function sampleMovies(...titles: string[]): SampleMovie[] {
	return titles
		.map((title) => SAMPLE_MOVIES.find((movie) => movie.title === title))
		.filter((movie): movie is SampleMovie => !!movie);
}

export interface CatalogMovie {
	title: string;
	/** TMDB movie id, for the movie page. */
	tmdbId: number;
	/** TMDB poster URL (w185). The gradient `tone` shows until it loads. */
	poster: string;
	/** One or two sentences; the row clips it with an ellipsis when it does not fit. */
	description: string;
	year: number;
	genre: SampleMovie['genre'];
	tone: PosterTone;
}

const CATALOG: ReadonlyArray<readonly [string, number, SampleMovie['genre']]> = [
	['Interstellar', 2014, 'Sci-fi'], ['Arrival', 2016, 'Sci-fi'], ['Moon', 2009, 'Drama'],
	['Sunshine', 2007, 'Sci-fi'], ['Gravity', 2013, 'Thriller'], ['Contact', 1997, 'Sci-fi'],
	['Blade Runner 2049', 2017, 'Sci-fi'], ['Ex Machina', 2014, 'Thriller'], ['The Martian', 2015, 'Sci-fi'],
	['Annihilation', 2018, 'Sci-fi'], ['Prisoners', 2013, 'Thriller'], ['Whiplash', 2014, 'Drama'],
	['Dune', 2021, 'Sci-fi'], ['Her', 2013, 'Drama'], ['Solaris', 1972, 'Sci-fi'],
	['Gattaca', 1997, 'Sci-fi'], ['Memento', 2000, 'Thriller'], ['Oldboy', 2003, 'Thriller'],
	['Parasite', 2019, 'Thriller'], ['Nightcrawler', 2014, 'Thriller'], ['Sicario', 2015, 'Thriller'],
	['The Prestige', 2006, 'Drama'], ['Inception', 2010, 'Sci-fi'], ['Looper', 2012, 'Sci-fi'],
	['Minority Report', 2002, 'Sci-fi'], ['Children of Men', 2006, 'Drama'], ['District 9', 2009, 'Sci-fi'],
	['Edge of Tomorrow', 2014, 'Sci-fi'], ['Source Code', 2011, 'Thriller'], ['Primer', 2004, 'Sci-fi'],
	['Coherence', 2013, 'Thriller'], ['Under the Skin', 2013, 'Drama'], ['A Quiet Place', 2018, 'Thriller'],
	['Gone Girl', 2014, 'Thriller'], ['Zodiac', 2007, 'Thriller'], ['Se7en', 1995, 'Thriller'],
	['Fargo', 1996, 'Drama'], ['There Will Be Blood', 2007, 'Drama'], ['Birdman', 2014, 'Drama'],
	['The Social Network', 2010, 'Drama'], ['Black Swan', 2010, 'Thriller'], ['Shutter Island', 2010, 'Thriller'],
	['The Illusionist', 2006, 'Drama'], ['Tenet', 2020, 'Sci-fi'], ['Oblivion', 2013, 'Sci-fi'],
	['Passengers', 2016, 'Sci-fi'], ['Elysium', 2013, 'Sci-fi'], ['Ad Astra', 2019, 'Sci-fi'],
	['Europa Report', 2013, 'Sci-fi'], ['Pitch Black', 2000, 'Sci-fi'], ['Alien', 1979, 'Sci-fi'],
	['The Thing', 1982, 'Thriller'], ['Blade Runner', 1982, 'Sci-fi'], ['Stalker', 1979, 'Drama'],
];

const DESCRIPTIONS: Record<string, string> = {
	'Interstellar': 'A farmer turned pilot leaves his children and flies through a wormhole to find a new home for humanity.',
	'Arrival': 'A linguist is called in to talk to visitors whose ships hover over twelve places on Earth.',
	'Moon': 'A lone worker at a lunar mining base starts to doubt what he knows about himself near the end of his contract.',
	'Sunshine': 'A crew carries a huge bomb toward the dying sun to restart it, and the trip goes wrong.',
	'Gravity': 'Two astronauts drift in orbit after debris destroys their shuttle and try to reach a station.',
	'Contact': 'A scientist picks up a radio signal from deep space that holds the plans for a strange machine.',
	'Blade Runner 2049': 'A new blade runner uncovers a secret that sends him looking for a missing officer.',
	'Ex Machina': 'A programmer is asked to judge whether a humanlike robot can really think.',
	'The Martian': 'An astronaut is left behind on Mars and has to grow food and find a way to call home.',
	'Annihilation': 'A biologist joins an expedition into a zone where nature and the laws of physics are changing.',
	'Prisoners': 'A father takes the search for his missing daughter into his own hands.',
	'Whiplash': 'A young drummer is pushed to the edge by a feared conservatory teacher.',
	'Dune': 'A young heir moves to a desert planet where the most valuable resource in the galaxy is found.',
	'Her': 'A lonely writer falls for the voice of his new operating system.',
	'Solaris': 'A psychologist visits a space station above an ocean planet that seems to read human minds.',
	'Gattaca': 'In a world sorted by genes, a man with the wrong DNA borrows another identity to reach space.',
	'Memento': 'A man who cannot form new memories hunts for his wife\'s killer using notes and tattoos.',
	'Oldboy': 'A man is freed after fifteen years in a locked room and has five days to learn why.',
	'Parasite': 'A poor family slowly takes over the jobs in the house of a rich one.',
	'Nightcrawler': 'A drifter finds work filming crime scenes at night and will do almost anything for a better shot.',
	'Sicario': 'An FBI agent joins a task force that crosses the border to fight a drug cartel.',
	'The Prestige': 'Two stage magicians fight over the best trick, and the rivalry costs them both.',
	'Inception': 'A thief who steals secrets from dreams is asked to plant an idea instead.',
	'Looper': 'A hired killer is sent a target from the future, and the target is his older self.',
	'Minority Report': 'A police unit arrests people for crimes before they happen, until its chief is named as a suspect.',
	'Children of Men': 'In a future where no children are born, a man must get a pregnant woman to safety.',
	'District 9': 'Aliens living in a camp near Johannesburg are about to be moved, and one agent gets caught in the plan.',
	'Edge of Tomorrow': 'A soldier relives the same day of an alien invasion each time he dies.',
	'Source Code': 'A soldier repeats the last eight minutes of a train ride to find the bomber.',
	'Primer': 'Two engineers build a machine in a garage and find it can send things back in time.',
	'Coherence': 'During a comet pass, a dinner party starts to notice strange things happening outside.',
	'Under the Skin': 'An alien in human form drives around Scotland and meets lone men.',
	'A Quiet Place': 'A family lives in silence to hide from creatures that hunt by sound.',
	'Gone Girl': 'A man becomes the main suspect when his wife disappears on their anniversary.',
	'Zodiac': 'A cartoonist and two investigators chase a serial killer who sends letters to the press.',
	'Se7en': 'Two detectives follow a killer who bases every crime on one of the seven deadly sins.',
	'Fargo': 'A car salesman hires two men to kidnap his wife, and a small town police chief follows the trail.',
	'There Will Be Blood': 'A ruthless oil prospector builds his fortune in early twentieth century California.',
	'Birdman': 'A former superhero actor tries to save his career with a play on Broadway.',
	'The Social Network': 'A student builds a website in his dorm room and loses friends as it grows.',
	'Black Swan': 'A dancer cast as the lead in Swan Lake loses her grip on reality under the pressure.',
	'Shutter Island': 'A marshal investigates a missing patient at a hospital for the criminally insane.',
	'The Illusionist': 'A magician in old Vienna tries to win back a woman promised to a prince.',
	'Tenet': 'A secret agent learns to move through time in reverse to stop a global threat.',
	'Oblivion': 'A repairman on an empty Earth finds a crashed ship that makes him question his orders.',
	'Passengers': 'A man wakes up ninety years early on a ship full of sleeping colonists.',
	'Elysium': 'In 2154 the rich live on a space habitat, and a worker on Earth fights to reach it.',
	'Ad Astra': 'An astronaut travels to the edge of the solar system to look for his missing father.',
	'Europa Report': 'A private crew flies to a moon of Jupiter to look for life under the ice.',
	'Pitch Black': 'Survivors of a crash on a desert planet find that darkness brings out something worse than a convict.',
	'Alien': 'The crew of a cargo ship answers a distress call and brings something deadly on board.',
	'The Thing': 'Researchers in Antarctica find a shape-shifting creature that can look like any of them.',
	'Blade Runner': 'A retired cop is sent to hunt four replicants who have returned to Earth.',
	'Stalker': 'A guide leads two men through a forbidden zone where a room is said to grant wishes.'
};

/** Poster paths found once through the TMDB search API (posters belong to their studios; TMDB is credited in the footer). */
const POSTERS: Record<string, string> = {
	'Interstellar': '/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg',
	'Arrival': '/pEzNVQfdzYDzVK0XqxERIw2x2se.jpg',
	'Moon': '/35IU0Mq0zFsN1mYwDGts5mKc77n.jpg',
	'Sunshine': '/oKGGeJ8qvm0UmClz43VJ31fzPP7.jpg',
	'Gravity': '/kZ2nZw8D681aphje8NJi8EfbL1U.jpg',
	'Contact': '/bCpMIywuNZeWt3i5UMLEIc0VSwM.jpg',
	'Blade Runner 2049': '/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
	'Ex Machina': '/dmJW8IAKHKxFNiUnoDR7JfsK7Rp.jpg',
	'The Martian': '/5BHuvQ6p9kfc091Z8RiFNhCwL4b.jpg',
	'Annihilation': '/4YRplSk6BhH6PRuE9gfyw9byUJ6.jpg',
	'Prisoners': '/uhviyknTT5cEQXbn6vWIqfM4vGm.jpg',
	'Whiplash': '/7fn624j5lj3xTme2SgiLCeuedmO.jpg',
	'Dune': '/v1tRXZ4JtD2Iv6fjkPvT4GiwslV.jpg',
	'Her': '/eCOtqtfvn7mxGl6nfmq4b1exJRc.jpg',
	'Solaris': '/pgqj7QoBPWFLLKtLEpPmFYFRMgB.jpg',
	'Gattaca': '/eSKr5Fl1MEC7zpAXaLWBWSBjgJq.jpg',
	'Memento': '/nzlv62aC0octS5AklAiWpXLX9Z0.jpg',
	'Oldboy': '/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg',
	'Parasite': '/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
	'Nightcrawler': '/j9HrX8f7GbZQm1BrBiR40uFQZSb.jpg',
	'Sicario': '/lz8vNyXeidqqOdJW9ZjnDAMb5Vr.jpg',
	'The Prestige': '/Ag2B2KHKQPukjH7WutmgnnSNurZ.jpg',
	'Inception': '/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg',
	'Looper': '/sNjL6SqErDBE8OUZlrDLkexfsCj.jpg',
	'Minority Report': '/qtgFcnwh9dAFLocsDk2ySDVS8UF.jpg',
	'Children of Men': '/k9IAS4TehZFcKi4HVByxZNPfqex.jpg',
	'District 9': '/tuGlQkqLxnodDSk6mp5c2wvxUEd.jpg',
	'Edge of Tomorrow': '/nBM9MMa2WCwvMG4IJ3eiGUdbPe6.jpg',
	'Source Code': '/nTr0lvAzeQmUjgSgDEHTJpnrxTz.jpg',
	'Primer': '/xEoq2WmDzpzxhkHEsmOYOg6BPg6.jpg',
	'Coherence': '/ezUtb9m5DeLwL2gxi4gktzNCvQv.jpg',
	'Under the Skin': '/55wmcXJIDYITr7JDijJTdvwSaAv.jpg',
	'A Quiet Place': '/nAU74GmpUk7t5iklEp3bufwDq4n.jpg',
	'Gone Girl': '/ts996lKsxvjkO2yiYG0ht4qAicO.jpg',
	'Zodiac': '/6YmeO4pB7XTh8P8F960O1uA14JO.jpg',
	'Se7en': '/191nKfP0ehp3uIvWqgPbFmI4lv9.jpg',
	'Fargo': '/rt7cpEr1uP6RTZykBFhBTcRaKvG.jpg',
	'There Will Be Blood': '/fa0RDkAlCec0STeMNAhPaF89q6U.jpg',
	'Birdman': '/rHUg2AuIuLSIYMYFgavVwqt1jtc.jpg',
	'The Social Network': '/n0ybibhJtQ5icDqTp8eRytcIHJx.jpg',
	'Black Swan': '/viWheBd44bouiLCHgNMvahLThqx.jpg',
	'Shutter Island': '/nrmXQ0zcZUL8jFLrakWc90IR8z9.jpg',
	'The Illusionist': '/1O9jUvqkHaGBMVRyOJz1AlkmALW.jpg',
	'Tenet': '/rrKH3VhHssGTCfPuaEQkxvEoElv.jpg',
	'Oblivion': '/eO3r38fwnhb58M1YgcjQBd3VNcp.jpg',
	'Passengers': '/jK9S6HANSf2no64v1x1HxfcpmcA.jpg',
	'Elysium': '/aRjuJuPXHtVs6YegfeeQWXGRs1E.jpg',
	'Ad Astra': '/xBHvZcjRiWyobQ9kxBhO6B2dtRI.jpg',
	'Europa Report': '/tbsfaBjiAW5vfrV06R8KCOzVOYy.jpg',
	'Pitch Black': '/3AnlxZ5CZnhKKzjgFyY6EHxmOyl.jpg',
	'Alien': '/vfrQk5IPloGg1v9Rzbh2Eg3VGyM.jpg',
	'The Thing': '/tzGY49kseSE9QAKk47uuDGwnSCu.jpg',
	'Blade Runner': '/63N9uy8nd9j7Eog2axPQ8lbr3Wj.jpg',
	'Stalker': '/1qhOyf5C4s9ZdvY8d5JDx9DFMeT.jpg',
};

/** TMDB movie ids, found once through the TMDB search API. */
const TMDB_IDS: Record<string, number> = {
	'Interstellar': 157336,
	'Arrival': 329865,
	'Moon': 17431,
	'Sunshine': 1272,
	'Gravity': 49047,
	'Contact': 686,
	'Blade Runner 2049': 335984,
	'Ex Machina': 264660,
	'The Martian': 286217,
	'Annihilation': 300668,
	'Prisoners': 146233,
	'Whiplash': 244786,
	'Dune': 438631,
	'Her': 152601,
	'Solaris': 593,
	'Gattaca': 782,
	'Memento': 77,
	'Oldboy': 670,
	'Parasite': 496243,
	'Nightcrawler': 242582,
	'Sicario': 273481,
	'The Prestige': 1124,
	'Inception': 27205,
	'Looper': 59967,
	'Minority Report': 180,
	'Children of Men': 9693,
	'District 9': 17654,
	'Edge of Tomorrow': 137113,
	'Source Code': 45612,
	'Primer': 14337,
	'Coherence': 220289,
	'Under the Skin': 97370,
	'A Quiet Place': 447332,
	'Gone Girl': 210577,
	'Zodiac': 1949,
	'Se7en': 807,
	'Fargo': 275,
	'There Will Be Blood': 7345,
	'Birdman': 194662,
	'The Social Network': 37799,
	'Black Swan': 44214,
	'Shutter Island': 11324,
	'The Illusionist': 1491,
	'Tenet': 577922,
	'Oblivion': 75612,
	'Passengers': 274870,
	'Elysium': 68724,
	'Ad Astra': 419704,
	'Europa Report': 174772,
	'Pitch Black': 2787,
	'Alien': 348,
	'The Thing': 1091,
	'Blade Runner': 78,
	'Stalker': 1398,
};

const TONES: PosterTone[] = ['a', 'b', 'c', 'd'];

/** A longer static list for the For you feed, repeated with new years so scrolling stays long. */
export const SAMPLE_CATALOG: CatalogMovie[] = CATALOG.map(([title, year, genre], index) => ({
	title,
	tmdbId: TMDB_IDS[title] ?? 0,
	poster: POSTERS[title] ? 'https://image.tmdb.org/t/p/w185' + POSTERS[title] : '',
	description: DESCRIPTIONS[title] ?? '',
	year,
	genre,
	tone: TONES[index % TONES.length],
}));
