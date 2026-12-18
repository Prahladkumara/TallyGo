"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { useTrips } from "@/context/TripContext";
import { calculateSettlements } from "@/lib/settlements";

const WELCOME_MESSAGE = {
  role: "assistant",
  text: "Hi! I’m your TallyGo assistant. Ask me about your trip expenses, balances, or settling up.",
};

export default function ChatAssistant() {
  const { trips, activeTrip, getTrip } = useTrips();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const tripPageMatch = pathname.match(/^\/trips\/([^/]+)/);
      const tripId = tripPageMatch ? decodeURIComponent(tripPageMatch[1]) : activeTrip?._id;
      const tripData = tripId ? await getTrip(tripId) : null;
      const settlement = tripData
        ? calculateSettlements(tripData.expenses, tripData.trip.members)
        : null;
      const tripContext = {
        savedTrips: trips.map(({ _id, title, currency, members, isActive }) => ({
          id: _id,
          title,
          currency,
          members,
          isActive,
        })),
        selectedTrip: tripData
          ? {
              ...tripData.trip,
              expenses: tripData.expenses,
              totalSpent: tripData.expenses.reduce((total, expense) => total + expense.totalAmount, 0),
              balances: settlement.balances,
              settlements: settlement.settlements,
            }
          : null,
      };
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, tripContext }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The assistant couldn’t reply.");
      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("The assistant returned an empty reply. Please try again.");
      }
      setMessages((current) => [...current, { role: "assistant", text: data.reply }]);
    } catch (sendError) {
      setError(sendError.message || "Unable to reach the assistant. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-44 right-4 z-50 sm:right-6">
      {open && (
        <section
          aria-label="TallyGo chat assistant"
          className="mb-3 flex h-[min(32rem,calc(100dvh-16rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-emerald-700 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <h2 className="text-sm font-bold">TallyGo Assistant</h2>
                <p className="text-xs text-emerald-100">Trip-aware help · details sent to Gemini</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-1.5 transition hover:bg-emerald-600"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto bg-zinc-50 p-3"
          >
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "ml-auto rounded-br-sm bg-emerald-600 text-white"
                    : "rounded-bl-sm border border-zinc-200 bg-white text-zinc-800"
                }`}
              >
                {message.text}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-sm text-zinc-500" role="status">
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking…
              </div>
            )}
            {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-zinc-200 bg-white p-3">
            <label htmlFor="chat-message" className="sr-only">Your message</label>
            <textarea
              id="chat-message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              maxLength={1500}
              rows={1}
              placeholder="Ask a question…"
              className="max-h-24 min-h-10 flex-1 resize-y rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              disabled={loading}
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((currentlyOpen) => !currentlyOpen)}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        aria-expanded={open}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 text-white shadow-lg transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
