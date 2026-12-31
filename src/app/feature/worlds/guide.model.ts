/** What a title is: the tag it gets in the lists. */
export type EntityKind = 'movie' | 'series' | 'anime' | 'book' | 'comic' | 'game';

/** How two characters stand to each other; the color of the line between them. */
export type RelationKind = 'friend' | 'enemy' | 'family' | 'love' | 'mentor' | 'serves';

export interface GuideEra {
	id: string;
	name: string;
	/** Position of the era in the story, first to last. */
	order: number;
}

/** A film, series, book or game of a world, with when it came out and when its story happens. */
export interface GuideEntity {
	/** A catalog release whose placement in the story has not been established. */
	releaseOnly?: boolean;
	id: string;
	kind: EntityKind;
	title: string;
	/** ISO date when known, else the year; `released` sorts, `releasedLabel` shows. */
	released: string;
	releasedLabel: string;
	/** TMDB title; with it the row links to the movie or series page. */
	tmdb?: { type: 'movie' | 'tv'; id: number };
	era: string;
	/** When the story happens, as the world names it (`TA 2941`). */
	storyLabel: string;
	/** Position in the story order, first to last. */
	storyOrder: number;
	/** What the title is, in a sentence or two; titles on TMDB get theirs from TMDB instead. */
	about?: string;
}

export interface GuideActor {
	name: string;
	profilePath?: string;
	/** The title the actor played the character in. */
	entity: string;
}

export interface GuideCharacter {
	id: string;
	name: string;
	/** The column the character sits in on the map. */
	group: string;
	about: string;
	actors: readonly GuideActor[];
	/** Titles the character appears in. */
	entities: readonly string[];
}

export interface GuideRelation {
	from: string;
	to: string;
	kind: RelationKind;
	/** What the relationship is, in a sentence. */
	text: string;
}

export interface GuideEvent {
	id: string;
	name: string;
	/** When it happens in the story. */
	when: string;
	/** What happened. */
	what: string;
	/** What it changed in the world. */
	impact: string;
	characters: readonly string[];
	entities: readonly string[];
}

export interface WorldGuide {
	eras: readonly GuideEra[];
	entities: readonly GuideEntity[];
	characters: readonly GuideCharacter[];
	relations: readonly GuideRelation[];
	events: readonly GuideEvent[];
	/** Where the facts come from. */
	sources: readonly string[];
}
