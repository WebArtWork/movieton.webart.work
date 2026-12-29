import { Component, computed, inject, input, booleanAttribute } from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import { LibraryService, MovieRef, Reaction } from '../../feature/library/library.service';

/**
 * The actions on a title: want to watch, watched and, once it is watched, like and love this.
 * One component for every list and the movie page, so a title keeps its state everywhere
 * (see LibraryService). Icon buttons by default; `labels` adds the words, for the movie page.
 */
@Component({
	selector: 'app-library-actions',
	templateUrl: './library-actions.component.html',
	host: { class: 'flex flex-wrap items-center gap-1 sm:gap-1.5' },
})
export class LibraryActionsComponent {
	private readonly _library = inject(LibraryService);
	private readonly _translate = inject(TranslateService);

	readonly movie = input.required<MovieRef>();
	readonly labels = input(false, { transform: booleanAttribute });

	private readonly _item = computed(() => this._library.item(this.movie()));
	protected readonly want = computed(() => this._item()?.status === 'want');
	protected readonly watched = computed(() => this._item()?.status === 'watched');
	protected readonly reaction = computed(() => this._item()?.reaction ?? null);

	protected readonly wantLabel = this._translate.translate('Want to watch');
	protected readonly watchedLabel = this._translate.translate('Watched');
	protected readonly likeLabel = this._translate.translate('Like');
	protected readonly loveLabel = this._translate.translate('Love this');

	protected toggle(status: 'want' | 'watched') {
		this._library.toggleStatus(this.movie(), status);
	}

	protected react(reaction: Reaction) {
		this._library.react(this.movie(), reaction);
	}
}
