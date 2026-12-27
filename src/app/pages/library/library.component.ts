import { Component, computed, signal } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';
import { CatalogMovie, SAMPLE_CATALOG } from '../../shared/sample-movies';

@Component({
	imports: [MovieRowComponent, TranslateDirective],
	templateUrl: './library.component.html',
})
export class LibraryComponent {
	protected readonly genres = [...new Set(SAMPLE_CATALOG.map((movie) => movie.genre))].sort();
	protected readonly genre = signal<CatalogMovie['genre'] | null>(null);
	protected readonly movies = computed(() => {
		const genre = this.genre();

		return genre ? SAMPLE_CATALOG.filter((movie) => movie.genre === genre) : SAMPLE_CATALOG;
	});
}
