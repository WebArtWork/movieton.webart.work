import { Service, signal } from '@angular/core';

export type Reaction = 'like' | 'super';

/**
 * Watch marks and reactions, shared by For you and Find a movie so a movie keeps its state on
 * both pages. Keyed by movie title. The state lives in memory only for now.
 */
@Service()
export class ReactionsService {
	/** Movies the user marked with Watch. Marking is one way; it reveals the reactions. */
	readonly watched = signal<ReadonlySet<string>>(new Set());
	readonly reactions = signal<Readonly<Record<string, Reaction>>>({});

	watch(title: string) {
		this.watched.update((current) => new Set(current).add(title));
	}

	/** Picking the active reaction again clears it. */
	react(title: string, reaction: Reaction) {
		this.reactions.update((current) => {
			if (current[title] === reaction) {
				const { [title]: _removed, ...rest } = current;

				return rest;
			}

			return { ...current, [title]: reaction };
		});
	}
}
