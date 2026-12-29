import { Component, computed, inject } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { AuthService } from '../../feature/auth/auth.service';
import { LibraryService } from '../../feature/library/library.service';
import { SettingsComponent } from '../../shared/settings/settings.component';

/** The profile: a guest card or the Google account, the library counters and the settings. */
@Component({
	imports: [SettingsComponent, TranslateDirective],
	templateUrl: './profile.component.html',
})
export class ProfileComponent {
	protected readonly auth = inject(AuthService);
	private readonly _library = inject(LibraryService);
	protected readonly stats = computed(() => [
		{ label: 'Saved', value: this._library.wantList().length },
		{ label: 'Watched', value: this._library.watchedList().length },
		{ label: 'Liked', value: this._library.likedList().length },
	]);

	constructor() {
		// Load Firebase now so the sign-in popup opens straight from the click.
		this.auth.preload();
	}
}
