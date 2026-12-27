import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';
import { CatalogMovie, SAMPLE_CATALOG } from '../../shared/sample-movies';

/**
 * Virtualized recommendations using the shared movie row inside individual glass cards.
 */
@Component({
	imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, MovieRowComponent, TranslateDirective],
	templateUrl: './for-you.component.html',
	host: { class: 'fixed inset-x-0 bottom-[6.5rem] top-[var(--topbar-h,4.25rem)] z-0 block' },
})
export class ForYouComponent {
	/** The 132px glass card plus its 12px bottom gap. */
	protected readonly rowHeight = 144;
	protected readonly movies: CatalogMovie[] = SAMPLE_CATALOG;

	protected trackTitle(_index: number, movie: CatalogMovie) {
		return movie.title;
	}
}
