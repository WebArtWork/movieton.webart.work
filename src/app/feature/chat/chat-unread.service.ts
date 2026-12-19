import { isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { ConversationService } from './conversation.service';
import type { Conversation } from './chat.models';

@Service()
export class ChatUnreadService {
	private readonly _auth = inject(AuthService);
	private readonly _conversations = inject(ConversationService);
	private readonly _items = signal<Conversation[]>([]);
	readonly counts = computed(() => Object.fromEntries(
		this._items().map((item) => [item.profileId, item.unreadForUser]),
	));

	constructor() {
		if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
		void this._auth.session().catch(() => undefined);
		effect((cleanup) => {
			const user = this._auth.user();
			this._items.set([]);
			if (!user) return;
			let disposed = false;
			let unsubscribe: (() => void) | undefined;
			void this._conversations.watchConversations(false, (items) => {
				if (!disposed) this._items.set(items);
			}, () => undefined).then((stop) => { if (disposed) stop(); else unsubscribe = stop; }).catch(() => undefined);
			cleanup(() => { disposed = true; unsubscribe?.(); });
		});
	}
}
