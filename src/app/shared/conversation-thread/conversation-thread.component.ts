import { DatePipe } from '@angular/common';
import { afterRenderEffect, Component, computed, effect, ElementRef, input, signal, viewChild } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { TranslateDirective } from '@wawjs/ngx-translate';
import type { ConversationMessage, MessageSender } from '../../feature/chat/chat.models';

interface ThreadMessage {
	id: string;
	sender: MessageSender;
	text: string;
	createdAt: Date | null;
	delivery?: 'sending' | 'sent' | 'failed';
}

@Component({
	selector: 'app-conversation-thread',
	imports: [DatePipe, FormField, TranslateDirective],
	templateUrl: './conversation-thread.component.html',
	host: { class: 'flex min-h-0 min-w-0 flex-1 flex-col' },
})
export class ConversationThreadComponent {
	readonly conversationId = input.required<string>();
	readonly messages = input.required<ConversationMessage[]>();
	readonly canSend = input(true);
	readonly administrator = input(false);
	readonly loading = input(false);
	readonly typingName = input<string | null>(null);
	readonly sendMessage = input.required<(id: string, text: string) => Promise<void>>();

	protected readonly draft = signal({ text: '' });
	protected readonly messageForm = form(this.draft, (fields) => maxLength(fields.text, 4000));
	private readonly _localMessages = signal<ThreadMessage[]>([]);
	private readonly _transcript = viewChild<ElementRef<HTMLDivElement>>('transcript');
	private _followLatest = true;

	protected readonly displayedMessages = computed<ThreadMessage[]>(() => {
		const saved = this.messages().map((message) => ({
			id: message.id,
			sender: message.sender,
			text: message.text,
			createdAt: message.createdAt?.toDate() ?? null,
		}));
		const ids = new Set(saved.map((message) => message.id));
		return [...saved, ...this._localMessages().filter((message) => !ids.has(message.id))];
	});
	protected readonly sending = computed(() => this._localMessages().some((message) => message.delivery !== 'failed'));

	constructor() {
		effect(() => {
			this.conversationId();
			this.draft.set({ text: '' });
			this._localMessages.set([]);
			this._followLatest = true;
		});
		effect(() => {
			const ids = new Set(this.messages().map((message) => message.id));
			this._localMessages.update((messages) => messages.filter((message) => !ids.has(message.id)));
		});
		afterRenderEffect(() => {
			this.displayedMessages();
			this.typingName();
			const transcript = this._transcript()?.nativeElement;
			if (transcript && this._followLatest) transcript.scrollTop = transcript.scrollHeight;
		});
	}

	protected onScroll() {
		const transcript = this._transcript()?.nativeElement;
		if (transcript) {
			this._followLatest = transcript.scrollHeight - transcript.scrollTop - transcript.clientHeight < 64;
		}
	}

	protected onEnter(event: Event) {
		const key = event as KeyboardEvent;
		if (key.shiftKey || key.isComposing || key.keyCode === 229) return;
		event.preventDefault();
		this.send();
	}

	protected send() {
		const text = this.draft().text.trim();
		if (!text || text.length > 4000 || this.sending() || !this.canSend()) return;
		const message: ThreadMessage = {
			id: crypto.randomUUID(),
			sender: this.administrator() ? 'human' : 'user',
			text,
			createdAt: new Date(),
			delivery: 'sending',
		};
		this._followLatest = true;
		this._localMessages.update((messages) => [...messages, message]);
		this.draft.set({ text: '' });
		void this._persist(message);
	}

	protected retry(message: ThreadMessage) {
		if (!this.canSend() || this.sending()) return;
		this._setDelivery(message.id, 'sending');
		void this._persist(message);
	}

	private async _persist(message: ThreadMessage) {
		const conversationId = this.conversationId();
		try {
			await this.sendMessage()(message.id, message.text);
			if (this.conversationId() === conversationId) this._setDelivery(message.id, 'sent');
		} catch {
			if (this.conversationId() === conversationId) this._setDelivery(message.id, 'failed');
		}
	}

	private _setDelivery(id: string, delivery: ThreadMessage['delivery']) {
		this._localMessages.update((messages) => messages.map((message) => message.id === id ? { ...message, delivery } : message));
	}
}
