import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';
import { CatalogMovie, SAMPLE_CATALOG } from '../../shared/sample-movies';

/**
 * Suggestions as one list of rows (virtual scroll, fixed row height).
 * Each row is the shared movie row: thumb, name, a short description and the Watch reactions.
 */
@Component({
	imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, MovieRowComponent, TranslateDirective],
	templateUrl: './for-you.component.html',
	host: { class: 'fixed inset-x-0 bottom-[6.5rem] top-[var(--topbar-h,4.25rem)] z-0 block' },
})
export class ForYouComponent {
	/** Row height in px; the viewport needs it to be fixed. Keep in sync with `h-[120px]` in the shared movie row. */
	protected readonly rowHeight = 120;
	protected readonly movies: CatalogMovie[] = SAMPLE_CATALOG;

	protected trackTitle(_index: number, movie: CatalogMovie) {
		return movie.title;
	}
}
