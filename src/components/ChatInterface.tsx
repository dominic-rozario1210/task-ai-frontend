
"use client";

import { useEffect, useState } from "react";
import { Send, Bot, Plus, MessageSquare, Loader2 } from "lucide-react";
import type { Conversation } from "@/types/chat.types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { askAI, getConversationHistory } from "@/services/ai.services";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export default function ChatInterface() {

    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [history, setHistory] = useState<Conversation[]>([]);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await getConversationHistory();

                setHistory(response.conversations);

            } catch (error) {
                console.error("History Error:", error);
            }
        };

        fetchHistory();
    }, []);

    const handleSendMessage = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!question.trim() || loading) return;

        const userQuestion = question.trim();

        setMessages((prev) => [
            ...prev,
            { role: "user", content: userQuestion },
        ]);

        setQuestion("");
        setLoading(true);
        setError("");

        try {
            const response = await askAI(userQuestion);

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: response.conversation.aiResponse,
                },
            ]);
            setHistory((prev) => [
                response.conversation,
                ...prev,
            ]);

        } catch (error) {
            console.error("AI Error:", error);

            setError("Unable to get AI response. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen bg-gray-50">

            {/* Sidebar */}
            <aside className="hidden w-72 flex-col border-r border-gray-200 bg-white p-5 md:flex">

                <h1 className="mb-8 text-2xl font-bold text-indigo-600">
                    Student Task AI
                </h1>

                <button
                    onClick={() => {
                        setMessages([]);
                        setError("");
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    <Plus size={18} />
                    New Chat
                </button>


                <div className="mt-8 flex-1 overflow-y-auto">

                    <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Recent Conversations
                    </p>

                    {history.length === 0 ? (
                        <p className="text-sm text-gray-400">
                            No conversations yet.
                        </p>
                    ) : (
                        <div className="space-y-2">

                            {history.map((conversation) => (
                                <div
                                    key={conversation._id}
                                    onClick={() => {
                                        setMessages([
                                            {
                                                role: "user",
                                                content: conversation.userMessage,
                                            },
                                            {
                                                role: "assistant",
                                                content: conversation.aiResponse,
                                            },
                                        ]);
                                    }}
                                    className="flex cursor-pointer items-center gap-3 rounded-lg p-3 text-sm text-gray-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                                >
                                    <MessageSquare size={17} />

                                    <span className="truncate">
                                        {conversation.userMessage}
                                    </span>
                                </div>
                            ))}

                        </div>
                    )}

                </div>


            </aside>

            {/* Main Chat */}
            <main className="flex flex-1 flex-col">

                {/* Header */}
                <header className="flex h-16 items-center border-b border-gray-200 bg-white px-6">

                    <div className="flex items-center gap-3">

                        <div className="rounded-lg bg-indigo-100 p-2">
                            <Bot className="text-indigo-600" size={22} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-gray-800">
                                AI Programming Assistant
                            </h2>

                            <p className="text-xs text-green-600">
                                Your learning companion
                            </p>
                        </div>

                    </div>

                </header>

                {/* Messages */}
                <section className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">

                    {messages.length === 0 && (
                        <div className="flex flex-1 items-center justify-center">
                            <div className="max-w-2xl text-center">

                                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
                                    <Bot size={34} className="text-indigo-600" />
                                </div>

                                <h1 className="mb-3 text-3xl font-bold text-gray-800">
                                    Hello, Student! 👋
                                </h1>

                                <p className="text-gray-500">
                                    Welcome to Student Task AI. Ask me anything
                                    about programming, concepts, or your projects.
                                </p>

                            </div>
                        </div>
                    )}

                    {messages.map((message, index) => (

                        <div
                            key={index}
                            className={`flex ${message.role === "user"
                                ? "justify-end"
                                : "justify-start"
                                }`}
                        >

                            <div
                                className={`max-w-2xl whitespace-pre-wrap rounded-2xl px-5 py-3 text-sm leading-7 ${message.role === "user"
                                    ? "bg-indigo-600 text-white"
                                    : "border border-gray-200 bg-white text-gray-700"
                                    }`}
                            >
                                <div className="prose prose-sm max-w-none break-words">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {message.content}
                                    </ReactMarkdown>
                                </div>
                            </div>

                        </div>

                    ))}

                    {loading && (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Loader2 size={18} className="animate-spin text-indigo-600" />
                            Gemini is thinking...
                        </div>
                    )}

                    {error && (
                        <p className="text-center text-sm text-red-500">
                            {error}
                        </p>
                    )}

                </section>

                {/* Input Area */}
                <div className="border-t border-gray-200 bg-white p-5">

                    <form
                        onSubmit={handleSendMessage}
                        className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-gray-300 bg-gray-50 p-2 focus-within:border-indigo-500"
                    >

                        <input
                            type="text"
                            placeholder="Ask your programming question..."
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            disabled={loading}
                            className="flex-1 bg-transparent px-3 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                        />

                        <button
                            type="submit"
                            disabled={!question.trim() || loading}
                            className="rounded-xl bg-indigo-600 p-3 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Send size={18} />
                        </button>

                    </form>

                    <p className="mt-3 text-center text-xs text-gray-400">
                        Student Task AI can make mistakes. Verify important information.
                    </p>

                </div>

            </main>

        </div>
    );
}
