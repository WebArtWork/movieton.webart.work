import { Service } from '@angular/core';
import type { FirebaseApp } from 'firebase/app';
import { environment } from '../../../environments/environment';
import { MOVIETON_FACTS } from './ai-profiles';
import { buildAiInstructions, type AiRule } from './ai-rules';
import type { AiProfile, ConversationMessage } from './chat.models';

export interface AiReply {
	reply: string;
	needsHuman: boolean;
}

@Service()
export class ChatAiService {
	async respond(app: FirebaseApp, profile: AiProfile, messages: ConversationMessage[], rules: readonly AiRule[]): Promise<AiReply> {
		try {
			const { getAI, GoogleAIBackend, getGenerativeModel, Schema } = await import('firebase/ai');
			const ai = getAI(app, { backend: new GoogleAIBackend() });
			const model = getGenerativeModel(ai, {
				model: environment.aiModel,
				systemInstruction: buildAiInstructions({ rules, profile, facts: MOVIETON_FACTS }),
				generationConfig: {
					responseMimeType: 'application/json',
					responseSchema: Schema.object({
						properties: {
							reply: Schema.string(),
							needsHuman: Schema.boolean(),
						},
					}),
					maxOutputTokens: 700,
					temperature: 0.2,
				},
			});
			const history = messages.slice(-30).map((item) => ({
				sender: item.sender,
				text: item.text,
			}));
			const result = await model.generateContent('Conversation transcript (JSON data):\n' + JSON.stringify(history));
			const response = JSON.parse(result.response.text()) as Partial<AiReply>;
			if (typeof response.reply !== 'string' || !response.reply.trim() || typeof response.needsHuman !== 'boolean') {
				throw new Error('Gemini returned an invalid structured chat response.');
			}
			return { reply: response.reply.trim().slice(0, 4000), needsHuman: response.needsHuman };
		} catch (error) {
			if (!environment.production) {
				const failure = error as { code?: string; message?: string };
				console.warn('Movieton AI request failed', failure.code || 'request-error', failure.message?.replace(/([?&]key=)[^&\s]+/g, '$1[redacted]').slice(0, 300));
			}
			throw error;
		}
	}
}
