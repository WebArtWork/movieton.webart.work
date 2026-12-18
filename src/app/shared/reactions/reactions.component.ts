import { Component, computed, inject, input } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { ReactionsService } from '../../feature/reactions/reactions.service';

/**
 * A Watch button that turns into two reactions, like on Netflix: thumbs up (like) and two thumbs
 * up (love this). Used on For you rows and Find a movie results.
 */
@Component({
	selector: 'app-reactions',
	imports: [TranslateDirective],
	templateUrl: './reactions.component.html',
	host: { class: 'flex items-center gap-2' },
})
export class ReactionsComponent {
	private readonly _reactions = inject(ReactionsService);

	readonly title = input.required<string>();

	protected readonly watched = computed(() => this._reactions.watched().has(this.title()));
	protected readonly reaction = computed(() => this._reactions.reactions()[this.title()]);

	protected watch() {
		this._reactions.watch(this.title());
	}

	protected react(reaction: 'like' | 'super') {
		this._reactions.react(this.title(), reaction);
	}
}
