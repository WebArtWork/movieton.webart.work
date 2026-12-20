import { inject, Service } from '@angular/core';
import type { DocumentData, DocumentSnapshot, Firestore, Unsubscribe } from 'firebase/firestore';
import { AuthService } from '../auth/auth.service';
import { INITIAL_AI_PROFILES } from './ai-profiles';
import { buildAiCatalog, DEFAULT_ENABLED_AI_RULES, enabledAiRules } from './ai-rules';
import { AiRulesService } from './ai-rules.service';
import { ChatAiService } from './chat-ai.service';
import { AI_REPLY_LEASE_MS, pendingReplyId, type AiProfile, type Conversation, type ConversationMessage, type ConversationStatus } from './chat.models';

type FirestoreSdk = typeof import('firebase/firestore');

@Service()
export class ConversationService {
	private readonly _auth = inject(AuthService);
	private readonly _ai = inject(ChatAiService);
	private readonly _rules = inject(AiRulesService);
	private readonly _running = new Set<string>();

	async connection(createGuest = false) {
		const session = await this._auth.session(createGuest);
		if (!session.user) throw new Error('Authentication required');
		const sdk = await import('firebase/firestore');
		return { ...session, user: session.user, sdk, db: sdk.getFirestore(session.app) };
	}

	async profile(id: string): Promise<AiProfile> {
		const { sdk, db } = await this.connection();
		const snapshot = await sdk.getDoc(sdk.doc(db, 'aiProfiles', id));
		const fallback = INITIAL_AI_PROFILES.find((item) => item.id === id);
		if (snapshot.exists()) return { ...snapshot.data(), id } as AiProfile;
		if (fallback) return fallback;
		throw new Error('Unknown AI profile');
	}

	async watchProfiles(next: (profiles: AiProfile[]) => void, error: (error: Error) => void): Promise<Unsubscribe> {
		const { sdk, db } = await this.connection();
		return sdk.onSnapshot(sdk.collection(db, 'aiProfiles'), (snapshot) => {
			const profiles = new Map(INITIAL_AI_PROFILES.map((profile) => [profile.id, profile]));
			for (const item of snapshot.docs) profiles.set(item.id, { ...item.data(), id: item.id } as AiProfile);
			next([...profiles.values()]);
		}, error);
	}

	async open(profileId: string): Promise<Conversation> {
		const { sdk, db, user } = await this.connection(true);
		if (!INITIAL_AI_PROFILES.some((profile) => profile.id === profileId)) await this.profile(profileId);
		const id = `${user.uid}_${profileId}`;
		const ref = sdk.doc(db, 'conversations', id);
		const current = await sdk.runTransaction(db, async (transaction) => {
			const existing = await transaction.get(ref);
			if (existing.exists()) return this._conversation(existing);
			transaction.set(ref, {
				ownerId: user.uid,
				profileId,
				userName: (user.displayName || '').slice(0, 120),
				userEmail: user.emailVerified ? (user.email || '') : '',
				status: 'ai',
				createdAt: sdk.serverTimestamp(),
				lastAt: sdk.serverTimestamp(),
				lastMessage: '',
				lastMessageId: null,
				lastSender: null,
				unreadForUser: 0,
				unreadForAdmin: 0,
				sequence: 0,
				pendingMessageId: null,
				claimId: null,
				claimedAt: null,
			});
			return null;
		});
		return current ?? this._conversation(await sdk.getDoc(ref));
	}

	async watchConversations(admin: boolean, next: (conversations: Conversation[]) => void, error: (error: Error) => void): Promise<Unsubscribe> {
		const { sdk, db, user } = await this.connection();
		const collection = sdk.collection(db, 'conversations');
		const query = admin ? collection : sdk.query(collection, sdk.where('ownerId', '==', user.uid));
		return sdk.onSnapshot(query, (snapshot) => next(snapshot.docs.map((item) => this._conversation(item))), error);
	}

	async watchConversation(id: string, next: (conversation: Conversation) => void, error: (error: Error) => void): Promise<Unsubscribe> {
		const { sdk, db } = await this.connection();
		return sdk.onSnapshot(sdk.doc(db, 'conversations', id), (snapshot) => {
			if (snapshot.exists()) next(this._conversation(snapshot));
			else error(new Error('Conversation not found'));
		}, error);
	}

	async watchMessages(id: string, next: (messages: ConversationMessage[]) => void, error: (error: Error) => void): Promise<Unsubscribe> {
		const { sdk, db } = await this.connection();
		return sdk.onSnapshot(this._messages(sdk, db, id), (snapshot) => {
			next(snapshot.docs.map((item) => this._message(item)));
		}, error);
	}

	async sendUser(id: string, messageId: string, text: string): Promise<boolean> {
		const { sdk, db } = await this.connection();
		const ref = sdk.doc(db, 'conversations', id);
		const message = sdk.doc(ref, 'messages', messageId);
		return sdk.runTransaction(db, async (transaction) => {
			const conversation = this._conversation(await transaction.get(ref));
			if ((await transaction.get(message)).exists()) return conversation.status === 'ai' && conversation.pendingMessageId === messageId;
			if (conversation.status === 'closed' || pendingReplyId(conversation)) {
				throw new Error('Conversation is waiting for a reply or is closed');
			}
			const sequence = conversation.sequence + 1;
			transaction.set(message, {
				sender: 'user', text, createdAt: sdk.serverTimestamp(), sequence, replyTo: null, needsHuman: false,
			});
			transaction.update(ref, {
				...this._last(sdk, messageId, text, 'user', sequence),
				unreadForAdmin: conversation.unreadForAdmin + 1,
				pendingMessageId: conversation.status === 'ai' ? messageId : null,
				claimId: null,
				claimedAt: null,
			});
			return conversation.status === 'ai';
		});
	}

	async respond(id: string): Promise<ConversationMessage | null> {
		if (this._running.has(id)) return null;
		this._running.add(id);
		try {
			const { sdk, db, app } = await this.connection();
			const ref = sdk.doc(db, 'conversations', id);
			const claimId = sdk.doc(sdk.collection(ref, 'messages')).id;
			const claimed = await sdk.runTransaction(db, async (transaction) => {
				const conversation = this._conversation(await transaction.get(ref));
				const pendingMessageId = pendingReplyId(conversation);
				if (!pendingMessageId) return null;
				if (conversation.claimId && (!conversation.claimedAt || Date.now() - conversation.claimedAt.toMillis() < AI_REPLY_LEASE_MS)) return null;
				transaction.update(ref, { pendingMessageId, claimId, claimedAt: sdk.serverTimestamp() });
				return { ...conversation, pendingMessageId };
			});
			if (!claimed?.pendingMessageId) return null;
			try {
				const context = sdk.query(sdk.collection(ref, 'messages'), sdk.orderBy('sequence', 'desc'), sdk.limit(30));
				const [profile, snapshot, rules] = await Promise.all([
					this.profile(claimed.profileId),
					sdk.getDocs(context),
					// Fall back to the defaults when the rules cannot be read, so the chat keeps answering.
					this._rules.load()
						.then((state) => enabledAiRules(state.enabled, buildAiCatalog(state.rules, state.groups)))
						.catch(() => enabledAiRules(DEFAULT_ENABLED_AI_RULES, buildAiCatalog([], []))),
				]);
				const reply = await this._ai.respond(app, profile, snapshot.docs.map((message) => this._message(message)).reverse(), rules);
				const replyId = 'ai_' + claimed.pendingMessageId;
				const message = sdk.doc(ref, 'messages', replyId);
				return await sdk.runTransaction(db, async (transaction) => {
					const current = this._conversation(await transaction.get(ref));
					if (current.status !== 'ai' || current.claimId !== claimId || current.pendingMessageId !== claimed.pendingMessageId) return null;
					if ((await transaction.get(message)).exists()) return null;
					const sequence = current.sequence + 1;
					transaction.set(message, {
						sender: 'ai', text: reply.reply, createdAt: sdk.serverTimestamp(), sequence,
						replyTo: claimed.pendingMessageId, needsHuman: reply.needsHuman,
					});
					transaction.update(ref, {
						...this._last(sdk, replyId, reply.reply, 'ai', sequence),
						status: reply.needsHuman ? 'pending' : 'ai',
						unreadForUser: current.unreadForUser + 1,
						pendingMessageId: null, claimId: null, claimedAt: null,
					});
					return {
						id: replyId, sender: 'ai' as const, text: reply.reply, createdAt: sdk.Timestamp.now(),
						sequence, replyTo: claimed.pendingMessageId, needsHuman: reply.needsHuman,
					};
				});
			} catch (error) {
				// Retain the unanswered message and release only this request's claim so it can be retried.
				await sdk.runTransaction(db, async (transaction) => {
					const current = this._conversation(await transaction.get(ref));
					if (current.status === 'ai' && current.claimId === claimId) {
						transaction.update(ref, { claimId: null, claimedAt: null });
					}
				}).catch(() => undefined);
				throw error;
			}
		} finally {
			this._running.delete(id);
		}
	}

	async sendHuman(id: string, messageId: string, text: string): Promise<void> {
		const { sdk, db } = await this.connection();
		const ref = sdk.doc(db, 'conversations', id);
		const message = sdk.doc(ref, 'messages', messageId);
		await sdk.runTransaction(db, async (transaction) => {
			const current = this._conversation(await transaction.get(ref));
			if ((await transaction.get(message)).exists()) return;
			if (current.status === 'closed') throw new Error('Conversation is closed');
			const sequence = current.sequence + 1;
			transaction.set(message, {
				sender: 'human', text, createdAt: sdk.serverTimestamp(), sequence, replyTo: null, needsHuman: false,
			});
			transaction.update(ref, {
				...this._last(sdk, messageId, text, 'human', sequence),
				status: 'human', unreadForUser: current.unreadForUser + 1, unreadForAdmin: 0,
				pendingMessageId: null, claimId: null, claimedAt: null,
			});
		});
	}

	async setStatus(id: string, status: Exclude<ConversationStatus, 'pending'>): Promise<void> {
		const { sdk, db } = await this.connection();
		const ref = sdk.doc(db, 'conversations', id);
		await sdk.runTransaction(db, async (transaction) => {
			const current = this._conversation(await transaction.get(ref));
			if (current.status === status) return;
			transaction.update(ref, {
				status,
				pendingMessageId: status === 'ai' && current.lastSender === 'user' ? current.lastMessageId : null,
				claimId: null,
				claimedAt: null,
			});
		});
	}

	async markRead(id: string, admin: boolean): Promise<void> {
		const { sdk, db } = await this.connection();
		const ref = sdk.doc(db, 'conversations', id);
		const field = admin ? 'unreadForAdmin' : 'unreadForUser';
		await sdk.runTransaction(db, async (transaction) => {
			const current = this._conversation(await transaction.get(ref));
			if (current[field] > 0) transaction.update(ref, { [field]: 0 });
		});
	}

	private _messages(sdk: FirestoreSdk, db: Firestore, id: string) {
		return sdk.query(sdk.collection(db, 'conversations', id, 'messages'), sdk.orderBy('sequence'));
	}

	private _conversation(snapshot: DocumentSnapshot<DocumentData>): Conversation {
		if (!snapshot.exists()) throw new Error('Conversation not found');
		return { ...snapshot.data({ serverTimestamps: 'estimate' }), id: snapshot.id } as Conversation;
	}

	private _message(snapshot: DocumentSnapshot<DocumentData>): ConversationMessage {
		return { ...snapshot.data({ serverTimestamps: 'estimate' }), id: snapshot.id } as ConversationMessage;
	}

	private _last(sdk: FirestoreSdk, id: string, text: string, sender: ConversationMessage['sender'], sequence: number) {
		return { lastMessage: text, lastMessageId: id, lastSender: sender, lastAt: sdk.serverTimestamp(), sequence };
	}
}
