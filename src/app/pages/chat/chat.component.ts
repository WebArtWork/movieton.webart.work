import { isPlatformBrowser, NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, PLATFORM_ID, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { LanguageService, TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
import { map } from 'rxjs';
import { FOUNDER_ROLES, INITIAL_AI_PROFILES } from '../../feature/chat/ai-profiles';
import { AI_REPLY_LEASE_MS, pendingReplyId, type AiProfile, type Conversation, type ConversationMessage } from '../../feature/chat/chat.models';
import { ConversationService } from '../../feature/chat/conversation.service';
import { ConversationThreadComponent } from '../../shared/conversation-thread/conversation-thread.component';

@Component({
	imports: [NgOptimizedImage, NgTemplateOutlet, TranslateDirective, ConversationThreadComponent],
	templateUrl: './chat.component.html',
	host: { class: 'fixed inset-x-0 bottom-[6.5rem] top-[var(--topbar-h,4.25rem)] z-0 block' },
})
export class ChatComponent {
	private readonly _service = inject(ConversationService);
	private readonly _language = inject(LanguageService);
	private readonly _translate = inject(TranslateService);
	private readonly _route = inject(ActivatedRoute);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private readonly _profileId = toSignal(this._route.paramMap.pipe(map((params) => params.get('profileId') || this._route.snapshot.data['profileId'] || '')), { initialValue: '' });
	private readonly _awaitingSend = signal<string | null>(null);
	private readonly _savedReply = signal<ConversationMessage | null>(null);
	private readonly _responding = new Set<string>();

	protected readonly profile = signal<AiProfile | null>(null);
	protected readonly profileRole = computed(() => {
		const profile = this.profile();
		return profile ? FOUNDER_ROLES[profile.id] || profile.biography : '';
	});
	protected readonly conversation = signal<Conversation | null>(null);
	private readonly _messages = signal<ConversationMessage[]>([]);
	protected readonly messages = computed(() => {
		const messages = this._messages();
		const reply = this._savedReply();
		return reply && !messages.some((message) => message.id === reply.id) ? [...messages, reply] : messages;
	});
	protected readonly loading = signal(true);
	protected readonly failed = signal(false);
	protected readonly replyFailed = signal(false);
	protected readonly typing = signal(false);
	protected readonly canSend = computed(() => {
		const conversation = this.conversation();
		return !!conversation && !this.loading() && !this.failed() && conversation.status !== 'closed' &&
			!pendingReplyId(conversation) && !this._awaitingSend();
	});
	private readonly _waitingForReply = computed(() => {
		const conversation = this.conversation();
		const pending = (conversation && pendingReplyId(conversation)) || this._awaitingSend();
		return conversation?.status === 'ai' && !!pending && !this.replyFailed() &&
			!this.messages().some((message) => message.replyTo === pending);
	});

	constructor() {
		effect(() => {
			const language = this._language.language();
			if (language) void this._translate.loadExtraTranslation('/i18n/landing/', { language });
		});
		effect((cleanup) => {
			this.typing.set(false);
			if (this._waitingForReply()) {
				const timer = setTimeout(() => this.typing.set(true), 1400);
				cleanup(() => clearTimeout(timer));
			}
		});
		effect((cleanup) => {
			const profileId = this._profileId();
			if (!profileId) return;
			this.profile.set(INITIAL_AI_PROFILES.find((profile) => profile.id === profileId) ?? null);
			this.conversation.set(null);
			this._messages.set([]);
			this._savedReply.set(null);
			this._awaitingSend.set(null);
			this.loading.set(true);
			this.failed.set(false);
			this.replyFailed.set(false);
			if (!this._isBrowser) return;
			let disposed = false;
			let timer: ReturnType<typeof setTimeout> | undefined;
			const stops: (() => void)[] = [];
			const register = (stop: () => void) => { if (disposed) stop(); else stops.push(stop); };
			const fail = () => { if (!disposed) { this.failed.set(true); this.loading.set(false); } };
			void (async () => {
				try {
					const initial = await this._service.open(profileId);
					if (disposed) return;
					this.conversation.set(initial);
					void this._service.profile(profileId).then((profile) => {
						if (!disposed) this.profile.set(profile);
					}).catch(() => undefined);
					register(await this._service.watchConversation(initial.id, (conversation) => {
						if (disposed) return;
						this.conversation.set(conversation);
						const awaiting = this._awaitingSend();
						if (awaiting && (conversation.status !== 'ai' || conversation.pendingMessageId === awaiting ||
							conversation.lastMessageId === 'ai_' + awaiting)) this._awaitingSend.set(null);
						if (conversation.unreadForUser) void this._service.markRead(conversation.id, false).catch(() => undefined);
						clearTimeout(timer);
						if (pendingReplyId(conversation)) {
							const remaining = conversation.claimedAt ? Math.max(0, conversation.claimedAt.toMillis() + AI_REPLY_LEASE_MS - Date.now()) : 0;
							timer = setTimeout(() => { if (!disposed && !this.replyFailed()) void this.retryReply(); }, remaining + 100);
						} else {
							this.replyFailed.set(false);
						}
					}, fail));
					register(await this._service.watchMessages(initial.id, (messages) => {
						if (disposed) return;
						this._messages.set(messages);
						if (messages.some((message) => message.id === this._savedReply()?.id)) this._savedReply.set(null);
						this.loading.set(false);
					}, fail));
				} catch { fail(); }
			})();
			cleanup(() => { disposed = true; clearTimeout(timer); stops.forEach((stop) => stop()); });
		});
	}

	protected readonly send = async (messageId: string, text: string) => {
		const conversation = this.conversation();
		if (!conversation) throw new Error('Conversation unavailable');
		if (conversation.status === 'ai') this._awaitingSend.set(messageId);
		try {
			const requiresReply = await this._service.sendUser(conversation.id, messageId, text);
			if (this.conversation()?.id === conversation.id) {
				if (requiresReply) void this._reply(conversation.id);
				else this._awaitingSend.set(null);
			}
		} catch (error) {
			if (this._awaitingSend() === messageId) this._awaitingSend.set(null);
			throw error;
		}
	};

	protected async retryReply() {
		const conversation = this.conversation();
		if (conversation && pendingReplyId(conversation)) await this._reply(conversation.id);
	}

	private async _reply(id: string) {
		if (this._responding.has(id)) return;
		this._responding.add(id);
		this.replyFailed.set(false);
		try {
			const reply = await this._service.respond(id, this._language.language() || 'en');
			if (reply && this.conversation()?.id === id) {
				if (!this._messages().some((message) => message.id === reply.id)) this._savedReply.set(reply);
				this._awaitingSend.set(null);
			}
		} catch {
			if (this.conversation()?.id === id) {
				this._awaitingSend.set(null);
				this.replyFailed.set(true);
			}
		} finally {
			this._responding.delete(id);
		}
	}
}
