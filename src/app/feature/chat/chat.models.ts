import type { Timestamp } from 'firebase/firestore';

export type ConversationStatus = 'ai' | 'pending' | 'human' | 'closed';
export type MessageSender = 'user' | 'ai' | 'human';

export interface AiProfile {
	id: string;
	name: string;
	photo: string;
	biography: string;
	expertise: string[];
	communicationStyle: string;
	systemInstructions: string;
}

export interface Conversation {
	id: string;
	ownerId: string;
	profileId: string;
	userName: string;
	userEmail: string;
	status: ConversationStatus;
	createdAt: Timestamp;
	lastAt: Timestamp;
	lastMessage: string;
	lastMessageId: string | null;
	lastSender: MessageSender | null;
	unreadForUser: number;
	unreadForAdmin: number;
	sequence: number;
	pendingMessageId: string | null;
	claimId: string | null;
	claimedAt: Timestamp | null;
}

export interface ConversationMessage {
	id: string;
	sender: MessageSender;
	text: string;
	createdAt: Timestamp;
	sequence: number;
	replyTo: string | null;
	needsHuman: boolean;
}

export const CONVERSATION_STATUSES: ConversationStatus[] = ['ai', 'pending', 'human', 'closed'];

export const STATUS_LABELS: Record<ConversationStatus, string> = {
	ai: 'AI assistant',
	pending: 'Needs human assistance',
	human: 'Human assistance',
	closed: 'Closed',
};

export const AI_REPLY_LEASE_MS = 120_000;

export function pendingReplyId(conversation: Conversation): string | null {
	if (conversation.status !== 'ai') return null;
	return conversation.pendingMessageId || (conversation.lastSender === 'user' ? conversation.lastMessageId : null);
}
