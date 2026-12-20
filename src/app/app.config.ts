import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';

import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { buildAbsoluteUrl, buildSeoTitleSuffix, provideNgxDefaultSeo } from '@wawjs/ngx-default';
import { provideNgxChatAi } from '@wawjs/ngx-chat-ai';
import { provideNgxCore } from '@wawjs/ngx-core';
import { provideNgxFeedback } from '@wawjs/ngx-feedback';
import { detectTimezoneLanguage, provideTranslate } from '@wawjs/ngx-translate';
import type { LanguageDetector } from '@wawjs/ngx-translate';
import { provideNgxUi, provideStartup, provideStartupTask } from '@wawjs/ngx-ui';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { AuthService, FIREBASE_APP_NAME } from './feature/auth/auth.service';
import { INITIAL_AI_PROFILES, MOVIETON_FACTS } from './feature/chat/ai-profiles';
import { companyProfile } from './feature/company/company.data';

/**
 * First visit only (a saved choice always wins). Our Ukrainian code is `ua`, but browsers report it
 * as `uk`, which the built-in browser detector would never match. The same mapping is in the
 * startup script in index.html, so the loading screen covers the English prerender.
 */
const detectLanguage: readonly LanguageDetector[] = [
	({ languages }) => {
		for (const locale of navigator.languages?.length ? navigator.languages : [navigator.language]) {
			const base = (locale ?? '').split(/[-_]/)[0]?.toLowerCase();
			const code = base === 'uk' ? 'ua' : base;

			if (code && languages.some((language) => language.code === code)) {
				return code;
			}
		}

		return null;
	},
	() => detectTimezoneLanguage({ 'Europe/Kyiv': 'ua', 'Europe/Kiev': 'ua' }),
];

export const appConfig: ApplicationConfig = {
	providers: [
		provideBrowserGlobalErrorListeners(),
		provideHttpClient(withFetch()),
		provideNgxCore({
			meta: {
				applyFromRoutes: true,
				useTitleSuffix: true,
				defaults: {
					// Fallback for pages without their own title, shown with the company suffix. It must
					// not be the company name, or the title would read "<name> | <name>".
					title: 'Movie discovery',
					titleSuffix: buildSeoTitleSuffix(companyProfile),
					description: companyProfile.defaultSeo.description,
					image: buildAbsoluteUrl(
						companyProfile.siteUrl,
						companyProfile.defaultSeo.image,
					),
					robots: companyProfile.defaultSeo.robots,
				},
			},
		}),
		provideNgxDefaultSeo({
			siteUrl: companyProfile.siteUrl,
		}),
		provideNgxUi(),
		provideRouter(
			routes,
			// The landing CTA links to its own section with routerLink + fragment.
			withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
		),
		provideClientHydration(withEventReplay()),
		// Feedback goes to our own Firebase project. The panel shares the app's sign-in (same Firebase
		// app name): the panel signs a visitor in anonymously, and AuthService links Google to that
		// same user, so the id and everything written under it is kept.
		provideNgxFeedback({
			projectId: environment.companyId,
			firebase: environment.firebase,
			appName: FIREBASE_APP_NAME,
			// Files need our own storage; until it is wired the attach and screenshot buttons stay hidden.
			upload: false,
		}),
		// Founder chats and their admin pages. They share the app's Firebase app and sign-in.
		provideNgxChatAi({
			auth: () => inject(AuthService),
			model: environment.aiModel,
			profiles: INITIAL_AI_PROFILES,
			facts: MOVIETON_FACTS,
		}),
		provideTranslate({
			defaultLanguage: environment.defaultLanguage,
			languages: environment.languages,
			folder: '/i18n/',
			detectLanguage,
		}),
		// Startup screen: shown only when the saved language differs from the prerendered one (see
		// index.html). It is released after the first render, which already waits for the language
		// (provideTranslate loads it in an app initializer). The saved
		// theme is applied before first paint in index.html. Add more waits with
		// provideStartupTask('name', () => promise).
		provideStartup(),
		// Keep the startup spinner up until the saved Google sign-in is restored (topbar photo, profile).
		provideStartupTask('user', () => inject(AuthService).whenReady()),
	],
};
