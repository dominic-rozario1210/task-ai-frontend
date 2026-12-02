
import axios from "axios";

import type {
    AskAIResponse,
    ConversationHistoryResponse,
} from "@/types/chat.types";

const API = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Ask AI
export const askAI = async (
    question: string
): Promise<AskAIResponse> => {
    const response = await API.post<AskAIResponse>(
        "/ai/ask",
        { question }
    );

    return response.data;
};

// Get conversation history
export const getConversationHistory = async (): Promise<ConversationHistoryResponse> => {
    const response = await API.get<ConversationHistoryResponse>(
        "/ai/history"
    );

    return response.data;
};
