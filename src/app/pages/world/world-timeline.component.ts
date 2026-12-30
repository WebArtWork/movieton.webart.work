import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import type { GuideEntity, WorldGuide } from '../../feature/worlds/guide.model';
import { WorldMediaService } from '../../feature/worlds/world-media.service';
import { TMDB_IMAGES } from '../../feature/tmdb/tmdb';
import { KIND_COLOR, KIND_LABEL } from './world-labels';

/**
 * The titles of a world in one order: by release date, or by when their story happens. The two orders are
 * what newcomers mix up, so each row also shows its place in the other one.
 */
@Component({
	selector: 'app-world-timeline',
	imports: [RouterLink, TranslateDirective],
	templateUrl: './world-timeline.component.html',
})
export class WorldTimelineComponent {
	readonly guide = input.required<WorldGuide>();
	readonly mode = input.required<'release' | 'story'>();

	private readonly _media = inject(WorldMediaService);

	constructor() {
		effect(() => {
			if (this.mode() === 'story') {
				void this._media.ensure(this.guide().entities.flatMap((entity) => (entity.tmdb && !entity.releaseOnly ? [entity.tmdb] : [])));
			}
		});
	}

	protected readonly kindLabel = KIND_LABEL;
	protected readonly kindColor = KIND_COLOR;

	/** Titles in the chosen order, in groups: none for releases, one per era for the story. */
	protected readonly groups = computed(() => {
		const guide = this.guide();

		if (this.mode() === 'release') {
			return [{ name: '', items: [...guide.entities].sort((a, b) => b.released.localeCompare(a.released)) }];
		}

		return guide.eras
			.map((era) => ({
				name: era.name,
				items: guide.entities.filter((entity) => entity.era === era.id).sort((a, b) => a.storyOrder - b.storyOrder),
			}))
			.filter((group) => group.items.length);
	});

	protected eraName(entity: GuideEntity) {
		return this.guide().eras.find((era) => era.id === entity.era)?.name ?? '';
	}

	/** 1-based place of a title in the story order. */
	protected storyPlace(entity: GuideEntity) {
		return entity.storyOrder;
	}

	/** The description of a title: TMDB's for titles on TMDB, ours for the rest. */
	protected about(entity: GuideEntity) {
		return entity.tmdb ? this._media.get(entity.tmdb.type, entity.tmdb.id)?.overview || entity.about || '' : (entity.about ?? '');
	}

	protected poster(entity: GuideEntity) {
		const path = entity.tmdb ? this._media.get(entity.tmdb.type, entity.tmdb.id)?.poster : null;

		return path ? `${TMDB_IMAGES}w154${path}` : null;
	}

	/** The characters of a title, the main ones first as the guide lists them. */
	protected characters(entity: GuideEntity) {
		return this.guide()
			.characters.filter((character) => character.entities.includes(entity.id))
			.slice(0, 8);
	}

	/** The events a title shows. */
	protected events(entity: GuideEntity) {
		return this.guide().events.filter((event) => event.entities.includes(entity.id));
	}

	protected characterNames(entity: GuideEntity) {
		return this.characters(entity)
			.map((character) => character.name)
			.join(', ');
	}

	protected eventNames(entity: GuideEntity) {
		return this.events(entity)
			.map((event) => event.name)
			.join(', ');
	}
}
