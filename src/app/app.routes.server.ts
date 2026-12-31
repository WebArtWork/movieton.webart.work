import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { INITIAL_AI_PROFILES } from './feature/chat/ai-profiles';
import { WORLD_GUIDES } from './feature/worlds/world-guides.data';
import { LIBRARY_TAB_SLUGS } from './pages/library/library-tabs';

export const serverRoutes: ServerRoute[] = [
	// Movie and actor pages load from TMDB by id, so they render in the browser only.
	{ path: 'movie/:id', renderMode: RenderMode.Client },
	{ path: 'tv/:id', renderMode: RenderMode.Client },
	{ path: 'person/:id', renderMode: RenderMode.Client },
	// Publish guides and their share previews as static pages.
	{
		path: 'world/:slug',
		renderMode: RenderMode.Prerender,
		fallback: PrerenderFallback.Client,
		async getPrerenderParams() {
			return Object.keys(WORLD_GUIDES).map((slug) => ({ slug }));
		},
	},
	// One page for every Library tab, each tab prerendered at its own address.
	{
		path: 'library/:tab',
		renderMode: RenderMode.Prerender,
		async getPrerenderParams() {
			return LIBRARY_TAB_SLUGS.map((tab) => ({ tab }));
		},
	},
	// Share previews are prerendered with public founder information only.
	...INITIAL_AI_PROFILES.map<ServerRoute>(({ id }) => ({ path: `chat/${id}`, renderMode: RenderMode.Prerender })),
	{ path: 'chat/:profileId', renderMode: RenderMode.Client },
	{ path: 'admin', renderMode: RenderMode.Client },
	{ path: 'admin/**', renderMode: RenderMode.Client },
	{
		path: '**',
		renderMode: RenderMode.Prerender,
	},
];
