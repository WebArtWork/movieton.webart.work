import { Component, inject } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { AuthService } from '../../feature/auth/auth.service';
import { SettingsComponent } from '../../shared/settings/settings.component';

/** The profile: a guest card or the Google account, empty counters and the settings. */
@Component({
	imports: [SettingsComponent, TranslateDirective],
	templateUrl: './profile.component.html',
})
export class ProfileComponent {
	protected readonly auth = inject(AuthService);
	protected readonly stats = ['Saved', 'Liked', 'Searches'];

	constructor() {
		// Load Firebase now so the sign-in popup opens straight from the click.
		this.auth.preload();
	}
}
