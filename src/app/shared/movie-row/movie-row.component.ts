import { booleanAttribute, Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactionsComponent } from '../reactions/reactions.component';
import { PosterTone } from '../sample-movies';

/**
 * One movie as a list row: thumb, name, a meta line, a short description and the Watch reactions.
 * Used by For you, Library, and Find a movie. Put it on an `<li>` inside a `<ul>` or `<ol>`.
 * Card variants can grow beyond the default 120px row height.
 *
 * Projected content: an element with the `meta` attribute fills the line under the name; any
 * other content goes between the meta line and the description (Find a movie puts the quote there).
 */
@Component({
	selector: 'li[app-movie-row]',
	imports: [ReactionsComponent, RouterLink],
	templateUrl: './movie-row.component.html',
	host: {
		class:
			'relative grid h-[120px] grid-cols-[auto_1fr] items-center gap-x-4 border-b border-[var(--c-border)] transition-colors hover:bg-[var(--c-bg-secondary)] has-[a:focus-visible]:bg-[var(--c-bg-secondary)] sm:grid-cols-[auto_1fr_auto]',
	},
})
export class MovieRowComponent {
	readonly title = input.required<string>();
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
}
