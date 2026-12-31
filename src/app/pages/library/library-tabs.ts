export type LibraryTab = 'foryou' | 'want' | 'watched' | 'calendar' | 'browse' | 'worlds';

/** The tabs of the Library, in order; `slug` is the last part of the address (`/library/worlds`). */
export const LIBRARY_TABS: readonly { id: LibraryTab; slug: string; label: string }[] = [
	{ id: 'foryou', slug: 'for-you', label: 'For you' },
	{ id: 'want', slug: 'want-to-watch', label: 'Want to watch' },
	{ id: 'watched', slug: 'watched', label: 'Watched' },
	{ id: 'calendar', slug: 'calendar', label: 'Calendar' },
	{ id: 'browse', slug: 'browse', label: 'Browse' },
	{ id: 'worlds', slug: 'worlds', label: 'Worlds' },
];

export const LIBRARY_TAB_SLUGS = LIBRARY_TABS.map((tab) => tab.slug);
