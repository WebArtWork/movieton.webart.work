export const environment: {
	apiUrl: string;
	production: boolean;
	companyId: string;
	defaultLanguage: string;
	languages: AppLanguage[];
	/** Public web config of the Firebase project (it is not a secret). */
	firebase: FirebaseWebConfig;
	appCheck: { siteKey: string };
	aiModel: string;
	/** Wyzie Subs key (sub.wyzie.io/redeem). It runs in the browser, so anyone can read it. */
	wyzie: { key: string };
	/** TMDB v3 API key or v4 read access token, used for posters and descriptions. */
	tmdb: { key: string };
} = {
	apiUrl: 'https://it.webart.work',
	production: true,
	companyId: 'movieton',
	defaultLanguage: 'en',
	firebase: {
		apiKey: 'AIzaSyDKNhPHYRt2hGDUxenihvPZk6PWFCZWLfA',
		authDomain: 'movieton-app.firebaseapp.com',
		projectId: 'movieton-app',
		storageBucket: 'movieton-app.firebasestorage.app',
		messagingSenderId: '242240549136',
		appId: '1:242240549136:web:a354670d4dedb19883b595',
		measurementId: 'G-22NKCS74CL',
	},
	appCheck: { siteKey: '6Lct-0suAAAAALoET_MT84VtDRwA6-zNbRjd4hoY' },
	aiModel: 'gemini-3.5-flash-lite',
	wyzie: { key: 'wyzie-rsx6qzqxryrx65lxrzv5t69wuqqf7rmx' },
	tmdb: { key: 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzMWZmNzdiYWYzMDNjNDZjNDk4ZDMzMTkzNzk4NjAyZSIsIm5iZiI6MTQxMzA1NzA4Ni4xMzkwMDAyLCJzdWIiOiI1NDM5OGEzZDBlMGEyNjQ5YTEwMDBhM2UiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.P8UqlOztiJa7yl_4CPXejuKs6hUfigqLI-KpNvgNXdQ' },
	languages: [
		{
			code: 'en',
			name: 'English',
			nativeName: 'English',
			flagSrc: 'flags/united-kingdom.svg',
			htmlLang: 'en',
			population: 280,
		},
		{
			code: 'ua',
			name: 'Ukrainian',
			nativeName: 'Українська',
			flagSrc: 'flags/ukraine.svg',
			htmlLang: 'uk',
			population: 35,
		},
	],
};

export interface FirebaseWebConfig {
	apiKey: string;
	authDomain: string;
	projectId: string;
	storageBucket: string;
	messagingSenderId: string;
	appId: string;
	measurementId?: string;
	[key: string]: unknown;
}

export interface AppLanguage {
	code: string;
	name: string;
	nativeName: string;
	flagSrc: string;
	htmlLang: string;
	population: number;
}
