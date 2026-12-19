import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
	imports: [RouterOutlet],
	template: `<div class="mx-auto h-full max-w-[var(--container)] px-3 py-3 sm:px-6 lg:py-4">
		<router-outlet />
	</div>`,
	host: { class: 'fixed inset-x-0 bottom-[6.5rem] top-[var(--topbar-h,4.25rem)] z-0 block' },
})
export class AdminLayoutComponent {}
