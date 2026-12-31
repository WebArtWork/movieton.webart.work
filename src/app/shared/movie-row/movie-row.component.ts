import { booleanAttribute, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MediaType } from '../../feature/library/library.service';
import { LibraryActionsComponent } from '../library-actions/library-actions.component';
import { PosterTone } from '../sample-movies';

/**
 * One movie as a list row: a poster attached to the left edge, then name, a meta line, a short
 * description and the library actions (want to watch, watched, reactions).
 * Used by For you, Library, and Find a movie. Put it on an `<li>` inside a `<ul>` or `<ol>`.
 * The row is a fixed 152px tall (For you's virtual scroll depends on it).
 *
 * Projected content: an element with the `meta` attribute fills the line under the name; any
 * other content goes between the meta line and the description (Find a movie puts the quote there).
 */
@Component({
	selector: 'li[app-movie-row]',
	imports: [LibraryActionsComponent, RouterLink],
	templateUrl: './movie-row.component.html',
	host: {
		class:
			'relative grid h-[152px] grid-cols-[auto_1fr] overflow-hidden [contain:paint] border-b border-[var(--c-border)] transition-colors hover:bg-[var(--c-bg-secondary)] has-[a:focus-visible]:bg-[var(--c-bg-secondary)]',
	},
})
export class MovieRowComponent {
	readonly title = input.required<string>();
	/** TMDB id and type; with them the row shows the library actions (want to watch, watched, reactions). */
	readonly tmdbId = input<number | null>(null);
	readonly mediaType = input<MediaType>('movie');
	readonly year = input<number | null>(null);
	/** Poster URL; the gradient tone shows until it loads, or when there is none. */
	readonly poster = input('');
	protected readonly failedPoster = signal('');
	readonly tone = input<PosterTone>('b');
	readonly description = input('');
	/** Movie page link (for example `['/movie', 157336]`); a click anywhere on the row opens it. */
	readonly link = input<readonly (string | number)[] | null>(null);
	/** Router state passed along with the link. */
	readonly linkState = input<Record<string, unknown> | undefined>(undefined);
	/** Hide the description on phones, where a row with extra content would not fit 120px. */
	readonly descriptionFromSm = input(false, { transform: booleanAttribute });
	/** What the library actions need; null (no actions) when the row has no TMDB id. */
	protected readonly ref = computed(() => {
		const id = this.tmdbId();

		return id ? { id, type: this.mediaType(), title: this.title(), poster: this.poster(), year: this.year() } : null;
	});
}
