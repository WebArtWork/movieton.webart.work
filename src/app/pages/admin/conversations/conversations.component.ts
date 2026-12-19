import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { INITIAL_AI_PROFILES } from '../../../feature/chat/ai-profiles';
import { CONVERSATION_STATUSES, STATUS_LABELS, type AiProfile, type Conversation, type ConversationMessage, type ConversationStatus } from '../../../feature/chat/chat.models';
import { ConversationService } from '../../../feature/chat/conversation.service';
import { ConversationThreadComponent } from '../../../shared/conversation-thread/conversation-thread.component';

@Component({
	imports: [DatePipe, TranslateDirective, FormField, ConversationThreadComponent],
	templateUrl: './conversations.component.html',
	host: { class: 'block h-full min-h-0' },
})
export class ConversationsComponent {
	private readonly _service = inject(ConversationService);
	protected readonly conversations = signal<Conversation[]>([]);
	protected readonly profiles = signal<AiProfile[]>(INITIAL_AI_PROFILES);
	protected readonly selectedId = signal<string | null>(null);
	protected readonly messages = signal<ConversationMessage[]>([]);
	protected readonly loading = signal(true);
	protected readonly threadLoading = signal(false);
	protected readonly failed = signal(false);
	protected readonly threadFailed = signal(false);
	protected readonly updating = signal(false);
	protected readonly statuses = CONVERSATION_STATUSES;
	protected readonly statusLabels = STATUS_LABELS;
	protected readonly filters = signal({ profile: 'all', status: 'all' });
	protected readonly filterForm = form(this.filters);
	protected readonly selected = computed(() => this.conversations().find((item) => item.id === this.selectedId()) ?? null);
	protected readonly selectedProfile = computed(() => this.profiles().find((item) => item.id === this.selected()?.profileId));
	protected readonly filtered = computed(() => {
		const { profile, status } = this.filters();
		return this.conversations()
			.filter((item) => (profile === 'all' || profile === item.profileId) && (status === 'all' || status === item.status))
			.sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending')
				|| Number(b.unreadForAdmin > 0) - Number(a.unreadForAdmin > 0)
				|| b.lastAt.toMillis() - a.lastAt.toMillis());
	});

	constructor() {
		effect((cleanup) => {
			let disposed = false;
			const stops: (() => void)[] = [];
			const register = (stop: () => void) => { if (disposed) stop(); else stops.push(stop); };
			const fail = () => { if (!disposed) { this.failed.set(true); this.loading.set(false); } };
			void this._service.watchConversations(true, (items) => {
				if (!disposed) { this.conversations.set(items); this.loading.set(false); }
			}, fail).then(register).catch(fail);
			void this._service.watchProfiles((items) => {
				if (!disposed) this.profiles.set(items);
			}, fail).then(register).catch(fail);
			cleanup(() => { disposed = true; stops.forEach((stop) => stop()); });
		});
		effect((cleanup) => {
			const id = this.selectedId();
			this.messages.set([]);
			this.threadFailed.set(false);
			this.threadLoading.set(!!id);
			if (!id) return;
			let disposed = false;
			let stop: (() => void) | undefined;
			const fail = () => { if (!disposed) { this.threadFailed.set(true); this.threadLoading.set(false); } };
			void this._service.watchMessages(id, (messages) => {
				if (!disposed) { this.messages.set(messages); this.threadLoading.set(false); }
			}, fail).then((unsubscribe) => { if (disposed) unsubscribe(); else stop = unsubscribe; }).catch(fail);
			cleanup(() => { disposed = true; stop?.(); });
		});
		effect(() => {
			const selected = this.selected();
			if (selected?.unreadForAdmin) void this._service.markRead(selected.id, true).catch(() => undefined);
		});
	}

	protected profileName(id: string) {
		return this.profiles().find((profile) => profile.id === id)?.name ?? id;
	}

	protected readonly send = async (messageId: string, text: string) => {
		const selected = this.selected();
		if (!selected) throw new Error('Conversation unavailable');
		await this._service.sendHuman(selected.id, messageId, text);
	};

	protected async changeStatus(status: Exclude<ConversationStatus, 'pending'>) {
		const selected = this.selected();
		if (!selected || this.updating()) return;
		this.updating.set(true);
		this.threadFailed.set(false);
		try { await this._service.setStatus(selected.id, status); }
		catch { this.threadFailed.set(true); }
		finally { this.updating.set(false); }
	}
}
