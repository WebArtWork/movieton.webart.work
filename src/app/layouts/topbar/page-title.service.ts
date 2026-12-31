import { Service, signal } from '@angular/core';

/**
 * A page name the page itself knows only after it loads (a world's name), shown in the top bar in place of
 * the route's fixed name. A page sets it when it shows and clears it when it goes away.
 */
@Service()
export class PageTitleService {
	readonly override = signal<string | null>(null);
}
