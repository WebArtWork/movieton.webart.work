import { isPlatformBrowser, Location } from '@angular/common';
import { Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ngxResource } from '@wawjs/ngx-core';
import { LanguageService, TranslateDirective } from '@wawjs/ngx-translate';
import { map } from 'rxjs';
import { MediaType } from '../../feature/movie/movie-details.service';
import { PersonDetails, PersonService } from '../../feature/person/person.service';
import { MovieRowComponent } from '../../shared/movie-row/movie-row.component';

type Filter = 'all' | MediaType;

/**
 * An actor's profile (`/person/:id`, TMDB id), laid out like common person pages: photo and
 * personal facts, biography, best known titles and the full filmography, newest first, with a
 * movies or shows filter. Data comes from TMDB in the user's language; rendered in the browser.
 */
@Component({
	imports: [MovieRowComponent, RouterLink, TranslateDirective],
	templateUrl: './person.component.html',
})
export class PersonComponent {
	private readonly _people = inject(PersonService);
	private readonly _language = inject(LanguageService);
	private readonly _location = inject(Location);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

	private readonly _id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => Number(params.get('id')))), {
		requireSync: true,
	});

	protected readonly person = ngxResource<PersonDetails | undefined, { id: number; language: string } | undefined>({
		params: () => {
			const id = this._id();
			const language = this._language.language() || 'en';

			return this._isBrowser && id ? { id, language } : undefined;
		},
		loader: ({ params }) => this._people.load(params.id, params.language),
	});

	protected readonly filter = signal<Filter>('all');
	protected readonly bioOpen = signal(false);

	private readonly _credits = computed(() => (this.person.hasValue() ? (this.person.value()?.credits ?? []) : []));

	protected readonly filters = computed(() => {
		const credits = this._credits();

		return [
			{ value: 'all' as Filter, label: 'All', count: credits.length },
			{ value: 'movie' as Filter, label: 'Movies', count: credits.filter((credit) => credit.type === 'movie').length },
			{ value: 'tv' as Filter, label: 'TV series', count: credits.filter((credit) => credit.type === 'tv').length },
		].filter((item) => item.value === 'all' || item.count);
	});

	protected readonly credits = computed(() => {
		const filter = this.filter();

		return filter === 'all' ? this._credits() : this._credits().filter((credit) => credit.type === filter);
	});

	/** The most voted titles, like "Known for" on common person pages. */
	protected readonly knownFor = computed(() =>
		[...this._credits()]
			.filter((credit) => credit.poster)
			.sort((a, b) => b.votes - a.votes)
			.slice(0, 8),
	);

	/** Age today, or at death. */
	protected readonly age = computed(() => {
		const person = this.person.hasValue() ? this.person.value() : undefined;

		if (!person?.birthday) {
			return null;
		}

		const born = new Date(person.birthday);
		const end = person.deathday ? new Date(person.deathday) : new Date();
		let age = end.getFullYear() - born.getFullYear();

		if (end.getMonth() < born.getMonth() || (end.getMonth() === born.getMonth() && end.getDate() < born.getDate())) {
			age--;
		}

		return age;
	});

	protected back() {
		this._location.back();
	}

	protected date(value: string): string {
		return value
			? new Date(value).toLocaleDateString(this._language.language() === 'ua' ? 'uk-UA' : 'en-US', {
					year: 'numeric',
					month: 'long',
					day: 'numeric',
				})
			: '';
	}
}
