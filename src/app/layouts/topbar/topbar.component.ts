import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { FeedbackService } from '@wawjs/ngx-feedback';
import { LanguageService, TranslateService } from '@wawjs/ngx-translate';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../feature/auth/auth.service';
import { AdminAccessService } from '../../feature/admin/admin-access.service';
import { PageTitleService } from './page-title.service';

/**
 * The topbar holds the logo, the current page name, the feedback button and the profile entry.
 * On the full-screen Shorts page it floats over the video instead: transparent, without the page name.
 * Held sideways (landscape) there it becomes a slim bar down the left edge, so it does not cut the video's height.
 */
@Component({
	selector: 'app-topbar',
	imports: [NgOptimizedImage, RouterLink],
	templateUrl: './topbar.component.html',
	host: { '[class]': 'overlay() ? "fixed inset-x-0 top-0 z-50 block landscape:inset-x-auto landscape:inset-y-0 landscape:left-0 landscape:w-[4.5rem]" : "sticky top-0 z-50 block"' },
})
export class TopbarComponent {
	private readonly _router = inject(Router);
	private readonly _pageTitle = inject(PageTitleService);
	private readonly _route = inject(ActivatedRoute);
	private readonly _translateService = inject(TranslateService);
	private readonly _languageService = inject(LanguageService);
	protected readonly feedback = inject(FeedbackService);
	protected readonly auth = inject(AuthService);
	protected readonly admin = inject(AdminAccessService);

	/** On /shorts the page fills the screen, so the topbar floats over the video. */
	protected readonly overlay = toSignal(
		this._router.events.pipe(
			filter((event) => event instanceof NavigationEnd),
			startWith(null),
			map(() => this._router.url.split(/[?#]/)[0] === '/shorts'),
		),
		{ initialValue: false },
	);

	/** The English page name: `data.page`, else the route meta title. */
	private readonly _pageName = toSignal(
		this._router.events.pipe(
			filter((event) => event instanceof NavigationEnd),
			startWith(null),
			map(() => {
				let route = this._route.snapshot;

				while (route.firstChild) {
					route = route.firstChild;
				}

				const data = route.data as { page?: string; meta?: { title?: string } };

				return data.page ?? data.meta?.title ?? '';
			}),
		),
		{ initialValue: '' },
	);

	protected readonly pageName = computed(() => {
		this._languageService.language();
		const name = this._pageTitle.override() ?? this._pageName();

		return name ? this._translateService.translate(name)() : '';
	});
}
