import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component, signal } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { CatalogMovie, SAMPLE_CATALOG } from '../../shared/sample-movies';

type Reaction = 'like' | 'super';

/**
 * Suggestions as one list of rows (virtual scroll, fixed row height).
 * Each row has a thumb, the name, a short description and a Watch button.
 * Watch turns into two reactions, like on Netflix: thumbs up (like) and two thumbs up (love this). The state lives in memory only for now.
 */
@Component({
	imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, TranslateDirective],
	templateUrl: './for-you.component.html',
	host: { class: 'fixed inset-x-0 bottom-[6.5rem] top-[var(--topbar-h,4.25rem)] z-0 block' },
})
export class ForYouComponent {
	/** Row height in px; the viewport needs it to be fixed. Keep in sync with `h-[120px]` in the template. */
	protected readonly rowHeight = 120;
	protected readonly movies: CatalogMovie[] = SAMPLE_CATALOG;
	/** Movies the user marked with Watch. Marking is one way; it reveals the reactions. */
	protected readonly watched = signal<ReadonlySet<string>>(new Set());
	protected readonly reactions = signal<Readonly<Record<string, Reaction>>>({});

	protected trackTitle(_index: number, movie: CatalogMovie) {
		return movie.title;
	}

	protected watch(title: string) {
		this.watched.update((current) => new Set(current).add(title));
	}

	protected react(title: string, reaction: Reaction) {
		this.reactions.update((current) => {
			if (current[title] === reaction) {
				const { [title]: _removed, ...rest } = current;

				return rest;
			}

			return { ...current, [title]: reaction };
		});
	}
}
