import { afterNextRender, Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { map } from 'rxjs';
import { PageTitleService } from '../../layouts/topbar/page-title.service';
import { worldBySlug } from '../../feature/worlds/worlds.data';
import { worldGuide } from '../../feature/worlds/world-guides.data';
import { WorldCharactersComponent } from './world-characters.component';
import { WorldEventsComponent } from './world-events.component';
import { WorldTimelineComponent } from './world-timeline.component';

type Tab = 'releases' | 'story' | 'characters' | 'events';

const TABS: readonly { id: Tab; label: string; icon: string }[] = [
	{ id: 'releases', label: 'Releases', icon: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z' },
	{ id: 'story', label: 'Story', icon: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z' },
	{ id: 'characters', label: 'Characters', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' },
	{ id: 'events', label: 'Events', icon: 'M13 2 3 14h9l-1 8 10-12h-9l1-8Z' },
];

const TAB_KEY = 'movieton.world.tab.v1';

/**
 * One world (`/world/:slug`): four tabs under the top bar, kept slim so the content gets the room. Releases
 * and Story list the titles in two orders, Characters and Events connect people, events and titles.
 */
@Component({
	imports: [TranslateDirective, WorldCharactersComponent, WorldEventsComponent, WorldTimelineComponent],
	templateUrl: './world.component.html',
})
export class WorldComponent {
	private readonly _slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('slug') ?? '')), {
		requireSync: true,
	});

	protected readonly tabs = TABS;
	protected readonly tab = signal<Tab>('releases');
	protected readonly guide = computed(() => worldGuide(this._slug()));

	constructor() {
		const title = inject(PageTitleService);

		// The prerendered page always shows Releases, so the saved tab comes back only after the first
		// browser render: restoring it earlier would not match the server's markup during hydration.
		afterNextRender(() => this.tab.set(this._savedTab()));
		effect(() => title.override.set(worldBySlug(this._slug())?.name ?? null));
		inject(DestroyRef).onDestroy(() => title.override.set(null));
	}

	/** Opens a tab and remembers it for the next world. */
	protected open(tab: Tab) {
		this.tab.set(tab);

		try {
			localStorage.setItem(TAB_KEY, tab);
		} catch {
			// Storage blocked: the choice lasts for this visit.
		}
	}

	/** Arrow keys move between tabs, like any tab list. */
	protected onTabKey(event: KeyboardEvent) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

		if (!step) {
			return;
		}

		const index = TABS.findIndex((item) => item.id === this.tab());
		const next = TABS[(index + step + TABS.length) % TABS.length];

		this.open(next.id);
		document.getElementById('world-tab-' + next.id)?.focus();
	}

	private _savedTab(): Tab {
		try {
			const saved = localStorage.getItem(TAB_KEY);

			return TABS.some((item) => item.id === saved) ? (saved as Tab) : 'releases';
		} catch {
			return 'releases';
		}
	}
}
