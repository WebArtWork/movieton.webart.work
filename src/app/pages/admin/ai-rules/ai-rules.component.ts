import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { INITIAL_AI_PROFILES, MOVIETON_FACTS } from '../../../feature/chat/ai-profiles';
import {
	buildAiCatalog,
	buildAiInstructions,
	DEFAULT_ENABLED_AI_RULES,
	enabledAiRules,
	type AiRule,
	type AiRuleGroup,
} from '../../../feature/chat/ai-rules';
import { AiRulesService, type AiRulesState } from '../../../feature/chat/ai-rules.service';
import type { AiProfile } from '../../../feature/chat/chat.models';
import { ConversationService } from '../../../feature/chat/conversation.service';

const TITLE_MAX = 80;
const TEXT_MAX = 1000;
const DESCRIPTION_MAX = 200;

interface EditorModel {
	title: string;
	text: string;
	description: string;
	group: string;
	optional: boolean;
}

/** What the inline editor is open for. `id` is empty for something new. */
type Editor =
	| { kind: 'rule'; id: string; exists: boolean; builtIn: boolean; core: boolean }
	| { kind: 'group'; id: string; exists: boolean; builtIn: boolean };

/**
 * Admin page for how the chat AI talks. Every rule and group can be edited: built-in ones ship as
 * defaults in code and an edit is stored in Firestore (Reset brings the default back); the admin's
 * own rules and groups can also be deleted. Which rules are on is a draft until saved. The preview
 * shows the exact instructions the model gets.
 */
@Component({
	imports: [FormField, NgTemplateOutlet, TranslateDirective],
	templateUrl: './ai-rules.component.html',
	host: { class: 'block h-full min-h-0 overflow-y-auto overscroll-contain' },
})
export class AiRulesComponent {
	private readonly _rulesService = inject(AiRulesService);
	private readonly _conversationService = inject(ConversationService);

	protected readonly titleMax = TITLE_MAX;
	protected readonly textMax = TEXT_MAX;

	protected readonly remote = signal<AiRulesState | null>(null);
	protected readonly failed = signal(false);
	protected readonly saving = signal(false);
	protected readonly saveError = signal(false);
	protected readonly savedNote = signal(false);

	protected readonly catalog = computed(() => buildAiCatalog(this.remote()?.rules ?? [], this.remote()?.groups ?? []));
	private readonly _storedRuleIds = computed(() => new Set((this.remote()?.rules ?? []).map((rule) => rule.id)));
	private readonly _storedGroupIds = computed(() => new Set((this.remote()?.groups ?? []).map((group) => group.id)));

	/** The enabled rule ids being edited; saved to Firestore with Save. */
	protected readonly draft = signal<string[]>([]);
	protected readonly dirty = computed(() => {
		const remote = this.remote();
		if (!remote) return false;
		const a = new Set(remote.enabled);
		const b = new Set(this.draft());
		return !remote.saved || a.size !== b.size || [...a].some((id) => !b.has(id));
	});

	protected readonly profiles = signal<AiProfile[]>(INITIAL_AI_PROFILES);
	protected readonly preview = signal({ profile: INITIAL_AI_PROFILES[0]?.id ?? '' });
	protected readonly previewForm = form(this.preview);
	protected readonly previewText = computed(() => {
		const { profile } = this.preview();
		const persona = this.profiles().find((item) => item.id === profile) ?? this.profiles()[0];
		if (!persona) return '';
		return buildAiInstructions({ rules: enabledAiRules(this.draft(), this.catalog()), profile: persona, facts: MOVIETON_FACTS });
	});

	protected readonly editor = signal<Editor | null>(null);
	protected readonly editorModel = signal<EditorModel>({ title: '', text: '', description: '', group: '', optional: false });
	protected readonly editorForm = form(this.editorModel, (fields) => {
		maxLength(fields.title, TITLE_MAX);
		maxLength(fields.text, TEXT_MAX);
		maxLength(fields.description, DESCRIPTION_MAX);
	});
	protected readonly canSaveEditor = computed(() => {
		const editor = this.editor();
		const { title, text } = this.editorModel();
		if (!editor || !title.trim()) return false;
		return editor.kind === 'group' || !!text.trim();
	});
	protected readonly editorBusy = signal(false);
	protected readonly editorError = signal(false);

	constructor() {
		effect((cleanup) => {
			let disposed = false;
			const stops: (() => void)[] = [];
			const register = (stop: () => void) => (disposed ? stop() : stops.push(stop));
			// Without Firestore the page still shows every rule, with the defaults switched on.
			const fail = () => {
				if (disposed) return;
				this.failed.set(true);
				if (!this.remote()) {
					this.remote.set({ enabled: [...DEFAULT_ENABLED_AI_RULES], saved: false, rules: [], groups: [] });
					this.draft.set([...DEFAULT_ENABLED_AI_RULES]);
				}
			};

			void this._rulesService
				.watch((state) => {
					if (disposed) return;
					this.failed.set(false);
					const keepDraft = this.remote() !== null && this.dirty();
					this.remote.set(state);
					if (!keepDraft) this.draft.set([...state.enabled]);
				}, fail)
				.then(register)
				.catch(fail);
			void this._conversationService
				.watchProfiles((items) => !disposed && this.profiles.set(items), () => undefined)
				.then(register)
				.catch(() => undefined);

			cleanup(() => {
				disposed = true;
				stops.forEach((stop) => stop());
			});
		});
	}

	protected isOn(id: string): boolean {
		return this.draft().includes(id);
	}

	/** The enabled rule of a group, or `''` for "No preference". */
	protected choice(group: AiRuleGroup & { rules: AiRule[] }): string {
		return group.rules.find((rule) => this.isOn(rule.id))?.id ?? '';
	}

	protected choose(group: AiRuleGroup & { rules: AiRule[] }, id: string) {
		const ids = new Set(group.rules.map((rule) => rule.id));
		this.draft.update((draft) => [...draft.filter((item) => !ids.has(item)), ...(id ? [id] : [])]);
	}

	protected toggle(id: string) {
		this.draft.update((draft) => (draft.includes(id) ? draft.filter((item) => item !== id) : [...draft, id]));
	}

	protected discard() {
		this.draft.set([...(this.remote()?.enabled ?? [])]);
	}

	protected async save() {
		if (this.saving()) return;
		this.saving.set(true);
		this.saveError.set(false);
		try {
			const catalog = this.catalog();
			const known = new Set([...catalog.groups.flatMap((group) => group.rules), ...catalog.extras].map((rule) => rule.id));
			await this._rulesService.saveEnabled(this.draft().filter((id) => known.has(id)));
			this.savedNote.set(true);
			setTimeout(() => this.savedNote.set(false), 2500);
		} catch {
			this.saveError.set(true);
		} finally {
			this.saving.set(false);
		}
	}

	/* Editor */

	protected isEditing(kind: Editor['kind'], id: string): boolean {
		const editor = this.editor();
		return !!editor && editor.kind === kind && editor.id === id;
	}

	/** Opens the editor for a new rule, placed in `group` (empty for an extra rule). */
	protected newRule(group = '') {
		this._open({ kind: 'rule', id: '', exists: false, builtIn: false, core: false }, { title: '', text: '', description: '', group, optional: false });
	}

	protected editRule(rule: AiRule) {
		this._open(
			{ kind: 'rule', id: rule.id, exists: this._storedRuleIds().has(rule.id), builtIn: !!rule.builtIn, core: !!rule.core },
			{ title: rule.title, text: rule.text, description: '', group: rule.group ?? '', optional: false },
		);
	}

	protected newGroup() {
		this._open({ kind: 'group', id: '', exists: false, builtIn: false }, { title: '', text: '', description: '', group: '', optional: true });
	}

	protected editGroup(group: AiRuleGroup) {
		this._open(
			{ kind: 'group', id: group.id, exists: this._storedGroupIds().has(group.id), builtIn: !!group.builtIn },
			{ title: group.title, text: '', description: group.description, group: '', optional: group.optional },
		);
	}

	protected closeEditor() {
		this.editor.set(null);
	}

	protected async saveEditor() {
		const editor = this.editor();
		if (!editor || !this.canSaveEditor() || this.editorBusy()) return;
		const { title, text, description, group, optional } = this.editorModel();
		await this._run(async () => {
			if (editor.kind === 'group') {
				await this._rulesService.saveGroup({ id: editor.id || undefined, exists: editor.exists, title: title.trim(), description: description.trim(), optional });
				return;
			}
			// Built-in rules keep their place; only the admin's own rules move between groups.
			const original = editor.builtIn ? (this._findRule(editor.id)?.group ?? null) : group || null;
			const id = await this._rulesService.saveRule({ id: editor.id || undefined, exists: editor.exists, title: title.trim(), text: text.trim(), group: editor.core ? null : original });
			// A new extra rule starts switched on; a new option in a group waits to be picked.
			if (!editor.id && !group) this.draft.update((draft) => [...draft, id]);
		});
	}

	/** Brings back the code version of an edited built-in rule. */
	protected resetRule(rule: AiRule) {
		if (!confirm(`Reset "${rule.title}" to its default wording?`)) return;
		void this._run(() => this._rulesService.deleteRule(rule.id));
	}

	protected deleteRule(rule: AiRule) {
		if (!confirm(`Delete the rule "${rule.title}"?`)) return;
		void this._run(async () => {
			await this._rulesService.deleteRule(rule.id);
			this.draft.update((draft) => draft.filter((id) => id !== rule.id));
		});
	}

	protected resetGroup(group: AiRuleGroup) {
		if (!confirm(`Reset the group "${group.title}" to its default?`)) return;
		void this._run(() => this._rulesService.deleteGroup(group.id));
	}

	protected deleteGroup(group: AiRuleGroup) {
		if (!confirm(`Delete the group "${group.title}"? Its options become extra rules.`)) return;
		void this._run(() => this._rulesService.deleteGroup(group.id));
	}

	private _open(editor: Editor, model: EditorModel) {
		this.editorModel.set(model);
		this.editorError.set(false);
		this.editor.set(editor);
	}

	private _findRule(id: string): AiRule | undefined {
		const catalog = this.catalog();
		return [...catalog.core, ...catalog.groups.flatMap((group) => group.rules), ...catalog.extras].find((rule) => rule.id === id);
	}

	/** Runs a Firestore write for the editor and closes it on success. */
	private async _run(write: () => Promise<unknown>) {
		this.editorBusy.set(true);
		this.editorError.set(false);
		try {
			await write();
			this.editor.set(null);
		} catch {
			this.editorError.set(true);
			// Reset and delete have no open editor to show the error in.
			if (!this.editor()) alert('Could not save this change. Try again.');
		} finally {
			this.editorBusy.set(false);
		}
	}
}
