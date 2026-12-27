import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
import { companyProfile } from '../../feature/company/company.data';
import { ADMIN_NAVIGATION } from '../../feature/admin/admin-navigation';

interface FooterPageLink {
	label: string;
	path: string;
	icon: string;
}

@Component({
	selector: 'app-footer',
	imports: [RouterLink, RouterLinkActive, TranslateDirective],
	templateUrl: './footer.component.html',
})
export class FooterComponent {
	private readonly _translateService = inject(TranslateService);

	private readonly _router = inject(Router);

	/** The full footer (brand, description, account links, copyright) is for the landing page only. */
	protected readonly isHome = toSignal(
		this._router.events.pipe(
			filter((event) => event instanceof NavigationEnd),
			startWith(null),
			map(() => this._router.url.split(/[?#]/)[0] === '/'),
		),
		{ initialValue: true },
	);
	protected readonly company = companyProfile;
	protected readonly currentYear = new Date().getFullYear();
	protected readonly isAdminMode = toSignal(
		this._router.events.pipe(
			filter((event) => event instanceof NavigationEnd),
			startWith(null),
			map(() => this._router.url.split(/[/?#]/)[1] === 'admin'),
		),
		{ initialValue: false },
	);
	/** The page links shown as the rounded menu. */
	private readonly _regularPages: FooterPageLink[] = [
		{ label: 'For you', path: '/for-you', icon: 'auto_awesome' },
		{ label: 'Shorts', path: '/shorts', icon: 'smart_display' },
		{ label: 'Library', path: '/library', icon: 'format_list_numbered' },
		{ label: 'Find a movie', path: '/search', icon: 'graphic_eq' },
	];
	protected readonly pages = computed(() => this.isAdminMode() ? ADMIN_NAVIGATION : this._regularPages);
	protected readonly companyDescription = this._translateService.translate(
		companyProfile.description,
	);
}
