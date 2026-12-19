import { Route, Routes } from '@angular/router';
import { buildRouteMeta } from '@wawjs/ngx-default';
import { companyProfile } from './feature/company/company.data';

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
	pageRoute('search', 'Find a movie', () =>
		import('./pages/search/search.component').then((m) => m.SearchComponent),
	),
	pageRoute('shorts', 'Shorts', () =>
		import('./pages/shorts/shorts.component').then((m) => m.ShortsComponent),
	),
	pageRoute('for-you', 'For you', () =>
		import('./pages/for-you/for-you.component').then((m) => m.ForYouComponent),
	),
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
	pageRoute('profile', 'Profile', () =>
		import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
	),
	// Prerendered to 404/index.html; the deploy workflow publishes it as 404.html for GitHub Pages.
	{ path: '404', ...notFoundRoute },
	// Unknown URLs reached inside the app (for example a broken link) show the same page.
	{ path: '**', ...notFoundRoute },
];
