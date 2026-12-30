import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import type { GuideCharacter, GuideRelation, RelationKind, WorldGuide } from '../../feature/worlds/guide.model';
import { TMDB_IMAGES } from '../../feature/tmdb/tmdb';
import { KIND_LABEL, RELATION_COLOR, RELATION_LABEL } from './world-labels';

type Side = 'friend' | 'enemy' | 'neutral';

/** Family, love and mentoring count as friendly; serving someone says nothing about how they feel. */
const SIDE: Record<RelationKind, Side> = {
	friend: 'friend',
	family: 'friend',
	love: 'friend',
	mentor: 'friend',
	enemy: 'enemy',
	serves: 'neutral',
};

const ORDER: Record<Side, number> = { friend: 0, enemy: 1, neutral: 2 };

interface Row {
	character: GuideCharacter;
	side: Side;
	relation: GuideRelation | null;
}

/**
 * Who is who in a world. Two columns once a character is picked: the characters on the left, sorted by how
 * they stand to the picked one (friends, enemies, the rest) with a few words on each relationship, and the
 * picked character's details on the right. On a phone the details open under the picked row instead.
 */
@Component({
	selector: 'app-world-characters',
	imports: [NgTemplateOutlet, RouterLink, TranslateDirective],
	templateUrl: './world-characters.component.html',
})
export class WorldCharactersComponent {
	readonly guide = input.required<WorldGuide>();

	protected readonly selectedId = signal<string | null>(null);
	private readonly _failedPortraits = signal<ReadonlySet<string>>(new Set());
	protected readonly relationColor = RELATION_COLOR;
	protected readonly relationLabel = RELATION_LABEL;
	protected readonly kindLabel = KIND_LABEL;

	private readonly _byId = computed(() => new Map(this.guide().characters.map((c) => [c.id, c])));
	private readonly _entities = computed(() => new Map(this.guide().entities.map((e) => [e.id, e])));

	protected readonly selected = computed(() => this._byId().get(this.selectedId() ?? ''));

	/** The characters, the picked one first and the rest sorted by how they stand to it. */
	protected readonly rows = computed<Row[]>(() => {
		const characters = this.guide().characters;
		const picked = this.selected();

		if (!picked) {
			return characters.map((character) => ({ character, side: 'neutral', relation: null }));
		}

		const relations = this.guide().relations;
		const rows = characters
			.filter((character) => character.id !== picked.id)
			.map<Row>((character) => {
				const relation = relations.find(
					(item) =>
						(item.from === picked.id && item.to === character.id) || (item.to === picked.id && item.from === character.id),
				);

				return { character, relation: relation ?? null, side: relation ? SIDE[relation.kind] : 'neutral' };
			});

		return [{ character: picked, side: 'neutral', relation: null }, ...rows.sort((a, b) => ORDER[a.side] - ORDER[b.side])];
	});

	protected pick(character: GuideCharacter) {
		this.selectedId.set(this.selectedId() === character.id ? null : character.id);
	}

	protected rowClass(row: Row) {
		if (row.character.id === this.selectedId()) {
			return 'bg-[var(--c-active-surface)] text-[var(--c-active-text)]';
		}

		switch (row.side) {
			case 'friend':
				return 'bg-emerald-500/10 hover:bg-emerald-500/15';
			case 'enemy':
				return 'bg-rose-500/10 hover:bg-rose-500/15';
			case 'neutral':
				return 'hover:bg-[var(--c-bg-tertiary)]';
		}
	}

	protected entityOf(id: string) {
		return this._entities().get(id);
	}

	protected actorLine(character: GuideCharacter) {
		return [...new Set(character.actors.map((actor) => actor.name))].join(' / ');
	}

	protected portrait(character: GuideCharacter): string | undefined {
		const failed = this._failedPortraits();
		const actor = character.actors.find(({ profilePath }) => profilePath && !failed.has(`${TMDB_IMAGES}w185${profilePath}`));
		return actor?.profilePath ? `${TMDB_IMAGES}w185${actor.profilePath}` : undefined;
	}

	protected markPortraitFailed(url: string) {
		this._failedPortraits.update((failed) => new Set([...failed, url]));
	}
}
