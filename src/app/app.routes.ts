import { Route, Routes } from '@angular/router';
import { buildRouteMeta } from '@wawjs/ngx-default';
import { companyProfile } from './feature/company/company.data';

const loadAuth = () => import('./pages/auth/auth.component').then((m) => m.AuthComponent);

/** Keep translated top-bar labels independent of search and share titles. */
const pageRoute = (path: string, page: string, loadComponent: Route['loadComponent']) => ({
	path,
	data: { page, meta: buildRouteMeta(companyProfile, `/${path}`) },
	loadComponent,
});

const authRoute = (path: string, mode: 'sign-in' | 'sign-up', page: string) => ({
	path,
	data: {
		page,
		meta: {
			...buildRouteMeta(companyProfile, `/${path}`),
			robots: 'noindex, follow',
		},
		mode,
	},
	loadComponent: loadAuth,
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
	pageRoute('results', 'Results', () =>
		import('./pages/results/results.component').then((m) => m.ResultsComponent),
	),
	pageRoute('shorts', 'Shorts', () =>
		import('./pages/shorts/shorts.component').then((m) => m.ShortsComponent),
	),
	pageRoute('for-you', 'For you', () =>
		import('./pages/for-you/for-you.component').then((m) => m.ForYouComponent),
	),
	pageRoute('profile', 'Profile', () =>
		import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
	),
	authRoute('sign-in', 'sign-in', 'Sign in'),
	authRoute('sign-up', 'sign-up', 'Create account'),
	// Prerendered to 404/index.html; the deploy workflow publishes it as 404.html for GitHub Pages.
	{ path: '404', ...notFoundRoute },
	// Unknown URLs reached inside the app (for example a broken link) show the same page.
	{ path: '**', ...notFoundRoute },
];
