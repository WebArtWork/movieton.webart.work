import type { EntityKind, RelationKind } from '../../feature/worlds/guide.model';

/** The English texts of the tags; each goes through the `translate` directive. */
export const KIND_LABEL: Record<EntityKind, string> = {
	movie: 'Movie',
	series: 'Series',
	anime: 'Anime',
	book: 'Book',
	comic: 'Comic',
	game: 'Game',
};

export const KIND_COLOR: Record<EntityKind, string> = {
	movie: 'bg-sky-400',
	series: 'bg-violet-400',
	anime: 'bg-pink-400',
	book: 'bg-amber-400',
	comic: 'bg-fuchsia-400',
	game: 'bg-emerald-400',
};

export const RELATION_LABEL: Record<RelationKind, string> = {
	friend: 'Friend',
	enemy: 'Enemy',
	family: 'Family',
	love: 'Love',
	mentor: 'Mentor',
	serves: 'Serves',
};

export const RELATION_COLOR: Record<RelationKind, string> = {
	friend: 'bg-[#4ade80]',
	enemy: 'bg-[#f87171]',
	family: 'bg-[#60a5fa]',
	love: 'bg-[#f472b6]',
	mentor: 'bg-[#fbbf24]',
	serves: 'bg-[#a78bfa]',
};
