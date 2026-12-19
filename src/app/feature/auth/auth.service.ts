import { isPlatformBrowser } from '@angular/common';
import { computed, inject, PLATFORM_ID, Service, signal } from '@angular/core';
import type { Auth, User } from 'firebase/auth';
import type { FirebaseApp } from 'firebase/app';
import { environment } from '../../../environments/environment';

export interface AppUser {
	id: string;
	name: string;
	email: string;
	photo: string;
	/** An anonymous user has not signed in with Google yet. */
	isAnonymous: boolean;
}

/** Same name as `appName` in `provideNgxFeedback`, so the feedback panel shares this sign-in. */
export const FIREBASE_APP_NAME = 'movieton';

const HINT_KEY = 'movieton.signedIn';

/**
 * Firebase sign-in for the app. Google is the only way to sign in.
 *
 * Everyone starts as an anonymous user (the feedback panel creates it the first time someone
 * writes). Signing in with Google links the Google account to that anonymous user, so the user
 * keeps the same id and everything written before stays theirs. If the Google account already has
 * an id from another device, the user switches to it and the old id is recorded in
 * `feedbackUserLinks/{newId}` so the old data can be attached to the account.
 *
 * Firebase loads with `import()` and only in the browser, so prerender never touches it.
 */
@Service()
export class AuthService {
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private _ready?: Promise<{
		app: FirebaseApp;
		auth: Auth;
		modules: { app: typeof import('firebase/app'); auth: typeof import('firebase/auth') };
	}>;
	private _anonymousSignIn?: Promise<User>;

	private readonly _user = signal<AppUser | null>(null);

	/** The current user, anonymous or Google. `null` until Firebase has loaded and restored a session. */
	readonly user = this._user.asReadonly();
	/** Signed in with Google (not just anonymous). */
	readonly signedIn = computed(() => {
		const user = this._user();

		return !!user && !user.isAnonymous;
	});
	readonly busy = signal(false);
	readonly failed = signal(false);

	constructor() {
		// Load Firebase at startup only for people who signed in before, so their photo shows at once.
		if (this._isBrowser && this._hint()) {
			void this._init().catch(() => undefined);
		}
	}

	/**
	 * Resolves once the saved sign-in is restored, so the startup screen can wait for the user.
	 * Visitors who never signed in resolve at once and Firebase is not loaded.
	 */
	async whenReady(): Promise<void> {
		if (!this._isBrowser || !this._hint()) {
			return;
		}

		try {
			const { auth } = await this._init();

			await auth.authStateReady();
			this._apply(auth.currentUser);
		} catch {
			// Offline or blocked: open the app as a guest instead of holding the screen.
		}
	}

	/** Loads Firebase ahead of a click, so the Google popup opens without waiting. */
	preload(): void {
		if (this._isBrowser) {
			void this._init().catch(() => undefined);
		}
	}

	async signInWithGoogle(): Promise<void> {
		if (!this._isBrowser || this.busy()) {
			return;
		}

		this.busy.set(true);
		this.failed.set(false);

		try {
			const { auth, modules } = await this._init();
			const provider = new modules.auth.GoogleAuthProvider();

			await auth.authStateReady();

			const current = auth.currentUser;

			try {
				if (current?.isAnonymous) {
					await modules.auth.linkWithPopup(current, provider);
					this._apply(auth.currentUser);
				} else {
					await modules.auth.signInWithPopup(auth, provider);
				}
			} catch (error) {
				const code = (error as { code?: string }).code;

				if (code === 'auth/credential-already-in-use' && current?.isAnonymous) {
					const credential = modules.auth.GoogleAuthProvider.credentialFromError(
						error as Parameters<typeof modules.auth.GoogleAuthProvider.credentialFromError>[0],
					);

					if (!credential) {
						throw error;
					}

					const oldId = current.uid;
					const result = await modules.auth.signInWithCredential(auth, credential);

					await this._recordLink(oldId, result.user.uid);
				} else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
					throw error;
				}
			}
		} catch {
			this.failed.set(true);
		} finally {
			this.busy.set(false);
		}
	}

	async signOut(): Promise<void> {
		const { auth, modules } = await this._init();

		await modules.auth.signOut(auth);
	}

	/** Reuse the same app, identity and App Check instance for authenticated data features. */
	async session(createGuest = false) {
		if (!this._isBrowser) {
			throw new Error('Firebase is available in the browser only.');
		}

		const { app, auth, modules } = await this._init();
		await auth.authStateReady();

		if (createGuest && !auth.currentUser) {
			this._anonymousSignIn ??= modules.auth.signInAnonymously(auth)
				.then((credential) => credential.user)
				.finally(() => { this._anonymousSignIn = undefined; });
			await this._anonymousSignIn;
		}

		if (this._user()?.id !== auth.currentUser?.uid) {
			this._apply(auth.currentUser);
		}
		return { app, auth, user: auth.currentUser };
	}

	private _init() {
		return (this._ready ??= (async () => {
			const [app, auth] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
			const firebaseApp =
				app.getApps().find((item) => item.name === FIREBASE_APP_NAME) ??
				app.initializeApp(environment.firebase, FIREBASE_APP_NAME);
			if (environment.appCheck.siteKey) {
				const appCheck = await import('firebase/app-check');
				if (!environment.production && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
					const debug = globalThis as typeof globalThis & { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string };
					debug.FIREBASE_APPCHECK_DEBUG_TOKEN ??= true;
				}
				appCheck.initializeAppCheck(firebaseApp, {
					provider: new appCheck.ReCaptchaEnterpriseProvider(environment.appCheck.siteKey),
					isTokenAutoRefreshEnabled: true,
				});
			}
			const instance = auth.getAuth(firebaseApp);

			auth.onIdTokenChanged(instance, (user) => this._apply(user));

			return { app: firebaseApp, auth: instance, modules: { app, auth } };
		})());
	}

	private _apply(user: User | null) {
		if (!user) {
			this._user.set(null);
			this._setHint(false);

			return;
		}

		this._user.set({
			id: user.uid,
			name: user.displayName ?? '',
			email: user.email ?? '',
			photo: user.photoURL ?? '',
			isAnonymous: user.isAnonymous,
		});
		this._setHint(!user.isAnonymous);
	}

	/** Keeps the old anonymous id next to the account id, so its feedback can be attached later. */
	private async _recordLink(oldId: string, newId: string) {
		const firestore = await import('firebase/firestore');
		const { app } = (await this._init()).modules;
		const firebaseApp = app.getApp(FIREBASE_APP_NAME);

		await firestore.setDoc(
			firestore.doc(firestore.getFirestore(firebaseApp), 'feedbackUserLinks', newId),
			{ fromUserIds: firestore.arrayUnion(oldId), updatedAt: Date.now() },
			{ merge: true },
		);
	}

	private _hint() {
		try {
			return localStorage.getItem(HINT_KEY) === '1';
		} catch {
			return false;
		}
	}

	private _setHint(on: boolean) {
		try {
			if (on) {
				localStorage.setItem(HINT_KEY, '1');
			} else {
				localStorage.removeItem(HINT_KEY);
			}
		} catch {
			// Storage can be blocked; the hint only speeds up the first paint.
		}
	}
}
