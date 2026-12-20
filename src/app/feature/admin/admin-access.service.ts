import { effect, inject, Service, signal } from '@angular/core';
import { ConversationService } from '@wawjs/ngx-chat-ai';
import { AuthService } from '../auth/auth.service';
import { INITIAL_AI_PROFILES } from '../chat/ai-profiles';

const BOOTSTRAP_EMAIL = 'ceo@webart.work';

@Service()
export class AdminAccessService {
	private readonly _auth = inject(AuthService);
	private readonly _chat = inject(ConversationService);
	private readonly _authorized = signal(false);
	readonly authorized = this._authorized.asReadonly();

	constructor() {
		effect(() => {
			const user = this._auth.user();
			this._authorized.set(false);
			if (user && !user.isAnonymous) void this.authorize();
		});
	}

	async authorize(): Promise<boolean> {
		this._authorized.set(false);
		try {
			const { app, auth, user } = await this._auth.session();
			if (!user || user.isAnonymous) return false;
			const token = await user.getIdTokenResult();
			if (token.signInProvider !== 'google.com' || token.claims['email_verified'] !== true ||
				typeof token.claims['email'] !== 'string') return false;

			const email = token.claims['email'];
			const sdk = await import('firebase/firestore');
			const db = sdk.getFirestore(app);
			const ref = sdk.doc(db, 'admins', user.uid);
			const firstAdmin = email === BOOTSTRAP_EMAIL;
			const snapshot = await sdk.getDoc(ref);
			const allowed = firstAdmin || (snapshot.exists() && snapshot.data()['active'] === true && snapshot.data()['email'] === email);
			if (!allowed || auth.currentUser?.uid !== user.uid) return false;

			if (firstAdmin && !snapshot.exists()) {
				await sdk.runTransaction(db, async (transaction) => {
					if (!(await transaction.get(ref)).exists()) transaction.set(ref, { email, active: true });
				});
			}
			// The chat rules require each persona in `aiProfiles`: write the missing ones, without
			// overwriting later edits. Personas stored before roles existed get their role once. A
			// failure here must not lock the admin out.
			await this._chat.seedProfiles().then(() => this._backfillRoles(sdk, db)).catch(() => undefined);
			if (auth.currentUser?.uid !== user.uid) return false;
			this._authorized.set(true);
			return true;
		} catch {
			this._authorized.set(false);
			return false;
		}
	}

	private async _backfillRoles(sdk: typeof import('firebase/firestore'), db: import('firebase/firestore').Firestore) {
		for (const profile of INITIAL_AI_PROFILES) {
			const ref = sdk.doc(db, 'aiProfiles', profile.id);
			const stored = await sdk.getDoc(ref);
			if (profile.role && stored.exists() && !stored.data()['role']) await sdk.updateDoc(ref, { role: profile.role });
		}
	}
}
