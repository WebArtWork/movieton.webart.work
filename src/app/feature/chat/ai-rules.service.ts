import { inject, Service } from '@angular/core';
import type { DocumentData, Unsubscribe } from 'firebase/firestore';
import { AuthService } from '../auth/auth.service';
import { DEFAULT_ENABLED_AI_RULES, type StoredAiRule, type StoredAiRuleGroup } from './ai-rules';

export interface AiRulesState {
	/** Ids of the rules that are on. */
	enabled: string[];
	/** False until an admin saved settings once; `enabled` then holds the defaults. */
	saved: boolean;
	/** `aiRules`: the admin's own rules and edits of built-in rules, oldest first. */
	rules: StoredAiRule[];
	/** `aiRuleGroups`: the admin's own groups and edits of built-in groups, oldest first. */
	groups: StoredAiRuleGroup[];
}

const SETTINGS = ['aiSettings', 'chat'] as const;

/**
 * Reads and writes the chat AI rules in Firestore: rules in `aiRules`, groups in `aiRuleGroups`
 * (an edit of a built-in rule or group uses its id) and the enabled rule ids in `aiSettings/chat`.
 */
@Service()
export class AiRulesService {
	private readonly _auth = inject(AuthService);

	async load(): Promise<AiRulesState> {
		const { sdk, db } = await this._connection();
		const [settings, rules, groups] = await Promise.all([
			sdk.getDoc(sdk.doc(db, ...SETTINGS)),
			sdk.getDocs(sdk.query(sdk.collection(db, 'aiRules'), sdk.orderBy('createdAt'))),
			sdk.getDocs(sdk.query(sdk.collection(db, 'aiRuleGroups'), sdk.orderBy('createdAt'))),
		]);

		return this._state(
			settings.exists() ? settings.data()['enabled'] : null,
			rules.docs.map((item) => this._rule(item.id, item.data())),
			groups.docs.map((item) => this._group(item.id, item.data())),
		);
	}

	async watch(next: (state: AiRulesState) => void, error: (error: Error) => void): Promise<Unsubscribe> {
		const { sdk, db } = await this._connection();
		let enabled: unknown = undefined;
		let rules: StoredAiRule[] | undefined;
		let groups: StoredAiRuleGroup[] | undefined;
		const emit = () => {
			if (enabled !== undefined && rules && groups) next(this._state(enabled, rules, groups));
		};
		const stops = [
			sdk.onSnapshot(sdk.doc(db, ...SETTINGS), (snapshot) => {
				enabled = snapshot.exists() ? snapshot.data()['enabled'] : null;
				emit();
			}, error),
			sdk.onSnapshot(sdk.query(sdk.collection(db, 'aiRules'), sdk.orderBy('createdAt')), (snapshot) => {
				rules = snapshot.docs.map((item) => this._rule(item.id, item.data()));
				emit();
			}, error),
			sdk.onSnapshot(sdk.query(sdk.collection(db, 'aiRuleGroups'), sdk.orderBy('createdAt')), (snapshot) => {
				groups = snapshot.docs.map((item) => this._group(item.id, item.data()));
				emit();
			}, error),
		];

		return () => stops.forEach((stop) => stop());
	}

	async saveEnabled(enabled: string[]): Promise<void> {
		const { sdk, db } = await this._connection();
		await sdk.setDoc(sdk.doc(db, ...SETTINGS), { enabled: [...new Set(enabled)], updatedAt: sdk.serverTimestamp() });
	}

	/**
	 * Saves a rule and returns its id. Without `id` a new rule is created; `exists` says whether
	 * `aiRules/{id}` is already stored (a built-in rule gets its document on the first edit).
	 */
	async saveRule(rule: { id?: string; exists: boolean; title: string; text: string; group: string | null }): Promise<string> {
		const { sdk, db } = await this._connection();
		const ref = rule.id ? sdk.doc(db, 'aiRules', rule.id) : sdk.doc(sdk.collection(db, 'aiRules'));
		const data = { title: rule.title, text: rule.text, group: rule.group, updatedAt: sdk.serverTimestamp() };

		await (rule.exists ? sdk.updateDoc(ref, data) : sdk.setDoc(ref, { ...data, createdAt: sdk.serverTimestamp() }));
		return ref.id;
	}

	/** Deletes an own rule, or removes the edit of a built-in rule so its default comes back. */
	async deleteRule(id: string): Promise<void> {
		const { sdk, db } = await this._connection();
		await sdk.deleteDoc(sdk.doc(db, 'aiRules', id));
	}

	/** Saves a group and returns its id; works like `saveRule`. */
	async saveGroup(group: { id?: string; exists: boolean; title: string; description: string; optional: boolean }): Promise<string> {
		const { sdk, db } = await this._connection();
		const ref = group.id ? sdk.doc(db, 'aiRuleGroups', group.id) : sdk.doc(sdk.collection(db, 'aiRuleGroups'));
		const data = { title: group.title, description: group.description, optional: group.optional, updatedAt: sdk.serverTimestamp() };

		await (group.exists ? sdk.updateDoc(ref, data) : sdk.setDoc(ref, { ...data, createdAt: sdk.serverTimestamp() }));
		return ref.id;
	}

	/** Deletes an own group (its rules become extra rules), or resets a built-in group. */
	async deleteGroup(id: string): Promise<void> {
		const { sdk, db } = await this._connection();
		await sdk.deleteDoc(sdk.doc(db, 'aiRuleGroups', id));
	}

	private async _connection() {
		const session = await this._auth.session();
		if (!session.user) throw new Error('Authentication required');
		const sdk = await import('firebase/firestore');
		return { sdk, db: sdk.getFirestore(session.app) };
	}

	private _state(enabled: unknown, rules: StoredAiRule[], groups: StoredAiRuleGroup[]): AiRulesState {
		const saved = Array.isArray(enabled);

		return {
			enabled: saved ? (enabled as unknown[]).filter((id): id is string => typeof id === 'string') : [...DEFAULT_ENABLED_AI_RULES],
			saved,
			rules,
			groups,
		};
	}

	private _rule(id: string, data: DocumentData): StoredAiRule {
		return { id, title: String(data['title'] ?? ''), text: String(data['text'] ?? ''), group: typeof data['group'] === 'string' ? data['group'] : null };
	}

	private _group(id: string, data: DocumentData): StoredAiRuleGroup {
		return { id, title: String(data['title'] ?? ''), description: String(data['description'] ?? ''), optional: data['optional'] === true };
	}
}
