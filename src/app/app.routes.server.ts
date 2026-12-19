import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
	// Movie and actor pages load from TMDB by id, so they render in the browser only.
	{ path: 'movie/:id', renderMode: RenderMode.Client },
	{ path: 'tv/:id', renderMode: RenderMode.Client },
	{ path: 'person/:id', renderMode: RenderMode.Client },
	{ path: 'chat/:profileId', renderMode: RenderMode.Client },
	{ path: 'admin', renderMode: RenderMode.Client },
	{ path: 'admin/**', renderMode: RenderMode.Client },
	{
		path: '**',
		renderMode: RenderMode.Prerender,
	},
];
