import { Component, effect, inject } from '@angular/core';
import { ChatPageComponent } from '@wawjs/ngx-chat-ai/chat';
import { LanguageService, TranslateService } from '@wawjs/ngx-translate';

/**
 * A founder chat from @wawjs/ngx-chat-ai, placed between the top bar and the bottom menu. It also
 * loads the landing translations, which hold the founders' names, roles and responsibilities.
 */
@Component({
	imports: [ChatPageComponent],
	template: '<ngx-chat-ai-chat />',
	host: { class: 'fixed inset-x-0 bottom-[6.5rem] top-[var(--topbar-h,4.25rem)] z-0 block' },
})
export class ChatComponent {
	private readonly _language = inject(LanguageService);
	private readonly _translate = inject(TranslateService);

	constructor() {
		effect(() => {
			const language = this._language.language();
			if (language) void this._translate.loadExtraTranslation('/i18n/landing/', { language });
		});
	}
}
