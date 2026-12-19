import { effect, inject, Service, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { INITIAL_AI_PROFILES } from '../chat/ai-profiles';

const BOOTSTRAP_EMAIL = 'ceo@webart.work';

@Service()
export class AdminAccessService {
	private readonly _auth = inject(AuthService);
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
			if (firstAdmin) {
				// Seed initial profiles without overwriting later configuration.
				await sdk.runTransaction(db, async (transaction) => {
					const refs = INITIAL_AI_PROFILES.map((profile) => sdk.doc(db, 'aiProfiles', profile.id));
					const snapshots = await Promise.all(refs.map((item) => transaction.get(item)));
					for (const [index, item] of snapshots.entries()) {
						if (!item.exists()) transaction.set(refs[index], INITIAL_AI_PROFILES[index]);
					}
				});
			}
			if (auth.currentUser?.uid !== user.uid) return false;
			this._authorized.set(true);
			return true;
		} catch {
			this._authorized.set(false);
			return false;
		}
	}
}
