
export interface Conversation {
    _id: string;
    userMessage: string;
    aiResponse: string;
    createdAt: string;
    updatedAt: string;
}

export interface AskAIResponse {
    message: string;
    conversation: Conversation;
}

export interface ConversationHistoryResponse {
    message: string;
    total: number;
    conversations: Conversation[];
}
