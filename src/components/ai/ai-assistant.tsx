"use client";

import { useState, useRef, useEffect } from "react";
import { X, Send, Bot } from "lucide-react";
import { useUIStore } from "@/store/ui-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

export function AIAssistant() {
  const { assistantOpen, setAssistantOpen } = useUIStore();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm your BizPulse AI advisor. Ask me about revenue, customers, or growth strategies." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!assistantOpen) return null;

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: userMsg }]);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply || data.error || "Sorry, I could not respond." }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Connection error. Please try again." }]);
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-card-border bg-background shadow-2xl">
      <div className="flex items-center justify-between border-b border-card-border p-4">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <span className="font-semibold">AI Copilot</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setAssistantOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "rounded-xl px-4 py-2 text-sm max-w-[90%]",
              msg.role === "user" ? "ml-auto neon-gradient text-white" : "glass-card"
            )}
          >
            {msg.content}
          </div>
        ))}
        {loading && <div className="glass-card rounded-xl px-4 py-2 text-sm text-muted">Thinking...</div>}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2 border-t border-card-border p-4">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about your business..."
        />
        <Button onClick={send} disabled={loading} size="icon" variant="gradient">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
