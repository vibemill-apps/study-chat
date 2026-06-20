"use client";

import { useState, useRef, useEffect } from "react";
import { systemPrompt, starterMessages } from "../lib/data";
import ChatBubble from "../lib/components/ChatBubble";
import TypingIndicator from "../lib/components/TypingIndicator";
import ChatInput from "../lib/components/ChatInput";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "0", role: "assistant", content: starterMessages[0] },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [aiReady, setAiReady] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://js.puter.com/v2/";
    script.onload = () => setAiReady(true);
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const replyText = await (window as any).puter.ai.chat(text, {
        system: systemPrompt,
      });
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: replyText || "",
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Sorry, something went wrong. Try again.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = () => {
    setMessages([
      { id: "0", role: "assistant", content: starterMessages[0] },
    ]);
  };

  const handleRegenerate = async () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUserMsg) return;
    setMessages((prev) => prev.slice(0, -1));
    setIsTyping(true);
    try {
      const replyText = await (window as any).puter.ai.chat(lastUserMsg.content, {
        system: systemPrompt,
      });
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: replyText || "",
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Sorry, something went wrong. Try again.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <main className="flex flex-col h-screen max-w-2xl mx-auto bg-gray-49">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 shadow-sm">
        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white text-lg font-bold">
          📘
        </div>
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-gray-800">StudyMate</h1>
          <p className="text-sm text-gray-500">Your peer tutor for tough concepts</p>
        </div>
        <button
          onClick={handleClear}
          className="text-xs text-gray-400 hover:text-gray-600 transition px-2 py-1 rounded border border-gray-200"
        >
          Clear chat
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={endRef} />
      </div>

      {/* Suggested chips */}
      <div className="px-4 py-2 flex gap-2 overflow-x-auto bg-white border-t border-gray-100">
        {["Explain binary trees", "What's a linked list?", "Help with recursion"].map(
          (chip) => (
            <button
              key={chip}
              onClick={() => handleSend(chip)}
              className="whitespace-nowrap text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition"
            >
              {chip}
            </button>
          )
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isTyping} />
    </main>
  );
}
// fix later
