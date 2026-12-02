
"use client";

import { useEffect, useState } from "react";
import {
    Send,
    Bot,
    Plus,
    MessageSquare,
    Loader2,
    Menu,
    X,
} from "lucide-react";

import type { Conversation } from "@/types/chat.types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
    askAI,
    getConversationHistory,
} from "@/services/ai.services";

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
    const [sidebarOpen, setSidebarOpen] = useState(false);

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

    const handleNewChat = () => {
        setMessages([]);
        setError("");
        setSidebarOpen(false);
    };

    const handleSelectHistory = (conversation: Conversation) => {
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

        setError("");
        setSidebarOpen(false);
    };

    return (
        <div className="flex h-dvh overflow-hidden bg-gray-50">

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    flex w-72 flex-col border-r border-gray-200
                    bg-white p-5 shadow-xl
                    transition-transform duration-300
                    md:relative md:z-0 md:translate-x-0 md:shadow-none
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                `}
            >
                {/* Sidebar Header */}
                <div className="mb-8 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-indigo-600 sm:text-2xl">
                        Student Task AI
                    </h1>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* New Chat */}
                <button
                    onClick={handleNewChat}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-indigo-700"
                >
                    <Plus size={18} />
                    New Chat
                </button>

                {/* Conversation History */}
                <div className="mt-8 min-h-0 flex-1 overflow-y-auto">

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
                                    onClick={() =>
                                        handleSelectHistory(conversation)
                                    }
                                    className="flex cursor-pointer items-center gap-3 rounded-lg p-3 text-sm text-gray-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                                >
                                    <MessageSquare
                                        size={17}
                                        className="shrink-0"
                                    />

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
            <main className="flex min-w-0 flex-1 flex-col">

                {/* Header */}
                <header className="flex h-16 shrink-0 items-center border-b border-gray-200 bg-white px-3 sm:px-6">

                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="mr-3 rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 md:hidden"
                        aria-label="Open sidebar"
                    >
                        <Menu size={22} />
                    </button>

                    <div className="flex min-w-0 items-center gap-3">
                        <div className="shrink-0 rounded-lg bg-indigo-100 p-2">
                            <Bot className="text-indigo-600" size={22} />
                        </div>

                        <div className="min-w-0">
                            <h2 className="truncate text-sm font-semibold text-gray-800 sm:text-base">
                                AI Programming Assistant
                            </h2>

                            <p className="text-xs text-green-600">
                                Your learning companion
                            </p>
                        </div>
                    </div>
                </header>

                {/* Messages */}
                <section className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-3 sm:p-5 md:p-6">

                    {messages.length === 0 && (
                        <div className="flex flex-1 items-center justify-center px-2">
                            <div className="max-w-2xl text-center">

                                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 sm:h-16 sm:w-16">
                                    <Bot
                                        size={30}
                                        className="text-indigo-600 sm:h-[34px] sm:w-[34px]"
                                    />
                                </div>

                                <h1 className="mb-3 text-2xl font-bold text-gray-800 sm:text-3xl">
                                    Hello, Student! 👋
                                </h1>

                                <p className="text-sm leading-6 text-gray-500 sm:text-base">
                                    Welcome to Student Task AI. Ask me anything
                                    about programming, concepts, or your projects.
                                </p>

                            </div>
                        </div>
                    )}

                    {messages.map((message, index) => (
                        <div
                            key={index}
                            className={`flex w-full ${
                                message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >
                            <div
                                className={`
                                    w-fit min-w-0 max-w-[95%]
                                    break-words rounded-2xl
                                    px-3 py-3 text-sm leading-7
                                    sm:max-w-[85%] sm:px-5
                                    md:max-w-2xl
                                    ${
                                        message.role === "user"
                                            ? "bg-indigo-600 text-white"
                                            : "border border-gray-200 bg-white text-gray-700"
                                    }
                                `}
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
                            <Loader2
                                size={18}
                                className="animate-spin text-indigo-600"
                            />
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
                <div className="shrink-0 border-t border-gray-200 bg-white p-3 sm:p-5">

                    <form
                        onSubmit={handleSendMessage}
                        className="mx-auto flex w-full max-w-3xl items-center gap-2 rounded-2xl border border-gray-300 bg-gray-50 p-2 transition focus-within:border-indigo-500 sm:gap-3"
                    >
                        <input
                            type="text"
                            placeholder="Ask your programming question..."
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            disabled={loading}
                            className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:px-3"
                        />

                        <button
                            type="submit"
                            disabled={!question.trim() || loading}
                            className="shrink-0 rounded-xl bg-indigo-600 p-2.5 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:p-3"
                            aria-label="Send message"
                        >
                            <Send size={18} />
                        </button>
                    </form>

                    <p className="mt-3 text-center text-[10px] text-gray-400 sm:text-xs">
                        Student Task AI can make mistakes. Verify important information.
                    </p>
                </div>
            </main>
        </div>
    );
}
