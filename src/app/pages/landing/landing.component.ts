import { NgOptimizedImage } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService, TranslateDirective, TranslateService } from '@wawjs/ngx-translate';

interface LandingItem {
	icon: string;
	title: string;
	text: string;
}

@Component({
	imports: [NgOptimizedImage, RouterLink, TranslateDirective],
	templateUrl: './landing.component.html',
	styleUrl: './landing.component.scss',
})
export class LandingComponent {
	private readonly _translateService = inject(TranslateService);
	private readonly _languageService = inject(LanguageService);

	protected readonly matches = ['Interstellar', 'Contact', 'Gravity'];

	protected readonly founders = [
		{
			name: 'Denys',
			photo: 'team/denys.png',
			role: 'Co-founder · Technology',
			responsibilities: [
				'Software architecture and development',
				'Search, data and API integrations',
				'Infrastructure, DevOps and deployments',
				'Security, privacy and system reliability',
				'Performance and technical maintenance',
			],
		},
		{
			name: 'Alina',
			photo: 'team/alina-v2.png',
			role: 'Co-founder · Product and Operations',
			responsibilities: [
				'Business analysis and requirements',
				'Product strategy and user research',
				'Quality assurance and release testing',
				'Customer support and feedback',
				'Marketing, partnerships and business operations',
			],
		},
	];

	protected readonly steps: LandingItem[] = [
		{
			icon: 'record_voice_over',
			title: 'Ask however you like',
			text: 'Say a line, record a clip or type what you remember. Half a memory is enough.',
		},
		{
			icon: 'speech_to_text',
			title: 'Your phone writes it down',
			text: 'Speech recognition built into your phone turns voice and video into text.',
		},
		{
			icon: 'subtitles',
			title: 'Movieton searches subtitles',
			text: 'The text is compared with movie subtitles in many languages.',
		},
		{
			icon: 'format_list_numbered',
			title: 'You pick the movie',
			text: 'You get a list of movies that could fit, best match first.',
		},
	];

	protected readonly features: LandingItem[] = [
		{
			icon: 'mic',
			title: 'Search by voice',
			text: 'Say the line you remember in your own language and see which movies it could come from.',
		},
		{
			icon: 'videocam',
			title: 'Search by video',
			text: 'Record or pick a short clip. Movieton pulls out the dialogue and looks it up.',
		},
		{
			icon: 'keyboard',
			title: 'Search by text',
			text: 'Describe a scene or type half a quote. A fuzzy memory is fine.',
		},
		{
			icon: 'translate',
			title: 'Subtitles in many languages',
			text: 'Search with the line the way you heard it, dubbed or subtitled.',
		},
		{
			icon: 'leaderboard',
			title: 'Ranked results',
			text: 'A list of possible movies, ordered by how well each one fits.',
		},
		{
			icon: 'bookmark_add',
			title: 'Save for later',
			text: 'Save any result with one tap and pick a film on movie night.',
		},
	];

	protected readonly areas: LandingItem[] = [
		{
			icon: 'graphic_eq',
			title: 'Find a movie',
			text: 'Search by voice, video or text when a title escapes you.',
		},
		{
			icon: 'smart_display',
			title: 'Shorts',
			text: 'Short clips from movies to swipe through.',
		},
		{
			icon: 'auto_awesome',
			title: 'For you',
			text: 'New picks based on what you like and save.',
		},
	];

	protected readonly reelPoints: string[] = [
		'Short clips you swipe through',
		'Save a movie you like with one tap',
		'A feed that fits your taste better over time',
	];

	protected readonly languages: string[] = [
		'English',
		'Українська',
		'Español',
		'Deutsch',
		'Français',
		'Polski',
		'Italiano',
		'Português',
		'Türkçe',
		'日本語',
		'한국어',
	];

	protected readonly faq: { question: string; answer: string }[] = [
		{
			question: 'Can I use Movieton today?',
			answer:
				'Not yet. Movieton is in development, and this page shows what we are building.',
		},
		{
			question: 'How does search by voice or video work?',
			answer:
				'Speech recognition built into your phone turns what you say, or the sound of a clip, into text. Movieton then compares that text with movie subtitles.',
		},
		{
			question: 'What if the first result is wrong?',
			answer:
				'You get several possible movies, best match first, so you can pick the right one yourself.',
		},
		{
			question: 'What is the difference between Shorts and For you?',
			answer:
				'Shorts is a feed of short movie clips. For you is a list of picks based on what you like and save.',
		},
			{
			question: 'Which languages are supported?',
			answer:
				'The app starts in English and Ukrainian. The subtitle database will cover more languages over time.',
		},
		{
			question: 'Which devices will it run on?',
			answer: 'Movieton is a mobile app. We will announce platforms closer to launch.',
		},
	];

	constructor() {
		// The landing page has a lot of text, so it keeps its own translation bundle. Extra bundles
		// are not reloaded when the language changes, so load it again for every language.
		effect(() => {
			const language = this._languageService.language();

			if (language) {
				void this._translateService.loadExtraTranslation('/i18n/landing/', { language });
			}
		});
	}
}
