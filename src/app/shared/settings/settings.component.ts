import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { LanguageService, TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
import { ThemeService } from '@wawjs/ngx-ui';
import type { Language } from '@wawjs/ngx-translate';
import type { AppLanguage } from '../../../environments/environment.prod';

/** Language and theme controls. They live on the sign in, sign up and profile pages, not in the topbar. */
@Component({
	selector: 'app-settings',
	imports: [NgOptimizedImage, TranslateDirective],
	templateUrl: './settings.component.html',
	styleUrl: './settings.component.scss',
})
export class SettingsComponent {
	private readonly _translateService = inject(TranslateService);
	private readonly _themeService = inject(ThemeService);
	private readonly _languageService = inject(LanguageService);

	protected readonly activeLanguage = this._languageService.language;
	protected readonly mode = computed(() => this._themeService.mode() ?? 'light');
	// The default language comes first, then the rest by number of speakers.
	protected readonly languages = computed(() => {
		const defaultLanguage = this._languageService.defaultLanguage();

		return this._languageService
			.languages()
			.map((language) => _toAppLanguage(language))
			.sort(
				(a, b) =>
					Number(b.code === defaultLanguage) - Number(a.code === defaultLanguage) ||
					b.population - a.population,
			);
	});
	protected readonly themes = [
		{ mode: 'light', label: 'Light', icon: 'light_mode' },
		{ mode: 'dark', label: 'Dark', icon: 'dark_mode' },
	] as const;

	protected setMode(mode: 'light' | 'dark') {
		this._themeService.setMode(mode);
	}

	/** Translations are signals, so the page updates in place; no navigation is needed. */
	protected setLanguage(language: AppLanguage) {
		return this._translateService.setLanguage(language.code);
	}
}

function _toAppLanguage(language: Language | undefined): AppLanguage {
	const fallback: AppLanguage = {
		code: 'en',
		name: 'English',
		nativeName: 'English',
		flagSrc: 'flags/united-kingdom.svg',
		htmlLang: 'en',
		population: 0,
	};

	return { ...fallback, ...(language as Partial<AppLanguage> | undefined) };
}
