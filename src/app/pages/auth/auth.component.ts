import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { map } from 'rxjs';
import { AuthService } from '../../feature/auth/auth.service';
import { SettingsComponent } from '../../shared/settings/settings.component';

type AuthMode = 'sign-in' | 'sign-up';

/** Sign in and sign up are the same thing: Google is the only way in. */
@Component({
	imports: [RouterLink, SettingsComponent, TranslateDirective],
	templateUrl: './auth.component.html',
	styleUrl: './auth.component.scss',
})
export class AuthComponent {
	private readonly _route = inject(ActivatedRoute);
	private readonly _router = inject(Router);
	private readonly _mode = toSignal(this._route.data.pipe(map((data) => data['mode'] as AuthMode)), {
		initialValue: 'sign-in' as AuthMode,
	});

	protected readonly auth = inject(AuthService);
	protected readonly isSignUp = computed(() => this._mode() === 'sign-up');

	constructor() {
		this.auth.preload();

		// Once signed in with Google there is nothing left to do here.
		effect(() => {
			if (this.auth.signedIn()) {
				void this._router.navigateByUrl('/profile');
			}
		});
	}
}
