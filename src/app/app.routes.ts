import { Route, Routes, UrlSegment } from '@angular/router';
import { buildRouteMeta } from '@wawjs/ngx-default';
import { companyProfile } from './feature/company/company.data';
import { adminGuard } from './feature/admin/admin.guard';
import { INITIAL_AI_PROFILES } from './feature/chat/ai-profiles';

/** Keep translated top-bar labels independent of search and share titles. */
const pageRoute = (path: string, page: string, loadComponent: Route['loadComponent']) => ({
	path,
	data: { page, meta: buildRouteMeta(companyProfile, `/${path}`) },
	loadComponent,
});

const notFoundRoute = {
	data: {
		page: 'Page not found',
		meta: {
			...buildRouteMeta(companyProfile, '/404'),
			robots: 'noindex, nofollow',
		},
	},
	loadComponent: () =>
		import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
};

export const routes: Routes = [
	{
		path: '',
		data: {
			page: 'Movieton',
			meta: {
				...buildRouteMeta(companyProfile, '/'),
				// The home title is the full company title (it already names the brand, and an org
				// title is the brand alone), so it gets no " | name" suffix and nothing is stripped.
				title: companyProfile.defaultSeo.title,
				titleSuffix: '',
			},
		},
		loadComponent: () =>
			import('./pages/landing/landing.component').then((m) => m.LandingComponent),
	},
	pageRoute('search', 'Search', () =>
		import('./pages/search/search.component').then((m) => m.SearchComponent),
	),
	pageRoute('shorts', 'Shorts', () =>
		import('./pages/shorts/shorts.component').then((m) => m.ShortsComponent),
	),
	// Each Library tab has its own address (`/library/worlds`); `/library` opens the first tab.
	{ path: 'library', pathMatch: 'full', redirectTo: 'library/for-you' },
	{
		path: 'library/:tab',
		data: { page: 'Library', meta: buildRouteMeta(companyProfile, '/library') },
		loadComponent: () => import('./pages/library/library.component').then((m) => m.LibraryComponent),
	},
	...(['movie', 'tv'] as const).map((type) => ({
		path: `${type}/:id`,
		data: {
			page: type === 'movie' ? 'Movie' : 'TV series',
			type,
			meta: { ...buildRouteMeta(companyProfile, `/${type}`), robots: 'noindex, follow' },
		},
		loadComponent: () => import('./pages/movie/movie.component').then((m) => m.MovieComponent),
	})),
	{
		path: 'person/:id',
		data: {
			page: 'Actor',
			meta: { ...buildRouteMeta(companyProfile, '/person'), robots: 'noindex, follow' },
		},
		loadComponent: () =>
			import('./pages/person/person.component').then((m) => m.PersonComponent),
	},
	{
		path: 'world/:slug',
		// An unknown slug does not match, so it ends on the not-found page. Loaded lazily to stay out of the first download.
		canMatch: [
			async (_route: Route, segments: UrlSegment[]) =>
				!!(await import('./feature/worlds/worlds.data')).worldBySlug(segments[1]?.path ?? null),
		],
		data: {
			page: 'World',
			meta: { ...buildRouteMeta(companyProfile, '/world'), robots: 'noindex, follow' },
		},
		loadComponent: () => import('./pages/world/world.component').then((m) => m.WorldComponent),
	},
	pageRoute('profile', 'Profile', () =>
		import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
	),
	...INITIAL_AI_PROFILES.map(({ id }) => ({
		path: `chat/${id}`,
		data: {
			page: 'Chat',
			profileId: id,
			meta: { ...buildRouteMeta(companyProfile, `/chat/${id}`), robots: 'noindex, nofollow' },
		},
		loadComponent: () => import('./pages/chat/chat.component').then((m) => m.ChatComponent),
	})),
	{
		path: 'chat/:profileId',
		data: { page: 'Chat', meta: { title: 'Chat', robots: 'noindex, nofollow' } },
		loadComponent: () => import('./pages/chat/chat.component').then((m) => m.ChatComponent),
	},
	{
		path: 'admin',
		canActivate: [adminGuard],
		canActivateChild: [adminGuard],
		loadComponent: () => import('./layouts/admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
		children: [
			{ path: '', pathMatch: 'full', redirectTo: 'conversations' },
			{
				path: 'conversations',
				data: { page: 'Conversations', meta: { title: 'Conversations', robots: 'noindex, nofollow' } },
				loadComponent: () => import('@wawjs/ngx-chat-ai/admin').then((m) => m.ConversationsPageComponent),
			},
			{
				path: 'ai-rules',
				data: { page: 'AI rules', meta: { title: 'AI rules', robots: 'noindex, nofollow' } },
				loadComponent: () => import('@wawjs/ngx-chat-ai/admin').then((m) => m.AiRulesPageComponent),
			},
		],
	},
	// Prerendered to 404/index.html; the deploy workflow publishes it as 404.html for GitHub Pages.
	{ path: '404', ...notFoundRoute },
	// Unknown URLs reached inside the app (for example a broken link) show the same page.
	{ path: '**', ...notFoundRoute },
];
