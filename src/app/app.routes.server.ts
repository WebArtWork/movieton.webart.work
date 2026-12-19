import { RenderMode, ServerRoute } from '@angular/ssr';
import { INITIAL_AI_PROFILES } from './feature/chat/ai-profiles';

export const serverRoutes: ServerRoute[] = [
	// Movie and actor pages load from TMDB by id, so they render in the browser only.
	{ path: 'movie/:id', renderMode: RenderMode.Client },
	{ path: 'tv/:id', renderMode: RenderMode.Client },
	{ path: 'person/:id', renderMode: RenderMode.Client },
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
