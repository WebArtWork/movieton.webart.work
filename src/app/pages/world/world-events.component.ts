import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { TMDB_IMAGES } from '../../feature/tmdb/tmdb';
import type { GuideEvent, WorldGuide } from '../../feature/worlds/guide.model';
import { WorldMediaService } from '../../feature/worlds/world-media.service';

/** What happened in a world and what it changed, each event tied to the characters in it and the titles that show it. */
@Component({
	selector: 'app-world-events',
	imports: [RouterLink, TranslateDirective],
	templateUrl: './world-events.component.html',
})
export class WorldEventsComponent {
	readonly guide = input.required<WorldGuide>();

	private readonly _media = inject(WorldMediaService);

	constructor() {
		effect(() => {
			const titles = new Set(this.guide().events.flatMap((event) => event.entities));
			void this._media.ensure(this.guide().entities.flatMap((entity) =>
				titles.has(entity.id) && entity.tmdb ? [entity.tmdb] : [],
			));
		});
	}

	private readonly _characters = computed(() => new Map(this.guide().characters.map((c) => [c.id, c])));
	private readonly _entities = computed(() => new Map(this.guide().entities.map((e) => [e.id, e])));

	protected character(id: string) {
		return this._characters().get(id)?.name ?? id;
	}

	protected entity(id: string) {
		return this._entities().get(id)?.title ?? id;
	}

	/** The posters of the titles that show an event, for the titles that are on TMDB. */
	protected posters(event: GuideEvent) {
		const entities = this._entities();

		return event.entities.flatMap((id) => {
			const entity = entities.get(id);
			const path = entity?.tmdb ? this._media.get(entity.tmdb.type, entity.tmdb.id)?.poster : null;

			return entity?.tmdb && path
				? [{ id, title: entity.title, link: ['/', entity.tmdb.type, entity.tmdb.id], src: `${TMDB_IMAGES}w154${path}` }]
				: [];
		});
	}
}
