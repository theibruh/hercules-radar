"use client";

import { useState, useEffect, useRef } from "react";
import { useAiChat } from "@/contexts/AiChatContext";
import GooseMascot from "@/components/GooseMascot";

// Shape of a single chat message in the conversation
interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const AVIATION_FUN_FACTS = [
  "The Boeing 747 has over 6 million parts",
  "A pilot and co-pilot eat different meals to avoid food poisoning",
  "The world's busiest airport by passengers is Hartsfield-Jackson Atlanta",
  "Airplane windows are round to distribute cabin pressure evenly",
  "The black box is actually bright orange for visibility",
  "Winglets save airlines up to 5% in fuel costs",
  "The Wright Brothers' first flight was shorter than a 747's wingspan",
  "Planes can fly with one engine, and pilots train for it regularly",
  "The contrails behind jets are made of ice crystals",
  "Most commercial flights cruise between 31,000 and 38,000 feet",
];

export default function AiChatWidget() {
  const { isOpen, activeFlight, openChat, closeChat } = useAiChat();
  const [gooseState, setGooseState] = useState<"idle" | "thinking" | "funfact">("idle");
  const [question, setQuestion] = useState("");
  // Full conversation: array of user and assistant messages
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // Text being streamed in from the current response (null = not streaming)
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [funFact, setFunFact] = useState<string | null>(null);
  const [remainingQuestions, setRemainingQuestions] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const funFactTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  // Ref to abort an in-flight stream if the user closes the panel
  const abortRef = useRef<AbortController | null>(null);
  // Ref for auto-scrolling the chat body to the latest message
  const chatBodyRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change or streaming text updates
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages, streamingText, gooseState]);

  // Fun fact rotation when chat is closed
  useEffect(() => {
    if (isOpen) {
      setFunFact(null);
      if (funFactTimer.current) clearInterval(funFactTimer.current);
      return;
    }

    const showRandomFact = () => {
      const randomFact = AVIATION_FUN_FACTS[Math.floor(Math.random() * AVIATION_FUN_FACTS.length)];
      setFunFact(randomFact);
      setGooseState("funfact");

      // Hide after 6 seconds
      setTimeout(() => {
        setFunFact(null);
        setGooseState("idle");
      }, 6000);
    };

    // Show first fact after 30 seconds, then every 45 seconds
    const initialDelay = setTimeout(() => {
      showRandomFact();
      funFactTimer.current = setInterval(showRandomFact, 45000);
    }, 30000);

    return () => {
      clearTimeout(initialDelay);
      if (funFactTimer.current) clearInterval(funFactTimer.current);
    };
  }, [isOpen]);

  // Focus input and reset state when chat opens
  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 100);
    // Fresh conversation each time the panel opens
    setMessages([]);
    setStreamingText(null);
    setErrorMessage("");
    setQuestion("");
  }, [isOpen]);

  // Cancel any in-flight stream when the panel closes
  useEffect(() => {
    if (!isOpen && abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, [isOpen]);

  const handleSend = async () => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || gooseState === "thinking") return;

    // Snapshot the current conversation before adding the new message
    // This becomes the "history" sent to the API
    const historySnapshot = [...messages];

    // Immediately show the users question in the chat
    const outgoingMessage: ChatMessage = { role: "user", content: trimmedQuestion };
    setMessages((prev) => [...prev, outgoingMessage]);
    setQuestion("");
    setGooseState("thinking");
    setErrorMessage("");

    // Create an AbortController so we can cancel the stream if needed
    const abortController = new AbortController();
    abortRef.current = abortController;

    try {
      const requestBody: Record<string, unknown> = {
        question: trimmedQuestion,
        history: historySnapshot,
      };

      // Attach flight context if viewing a specific flight
      if (activeFlight) {
        requestBody.flight = activeFlight;
      }

      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
        signal: abortController.signal,
      });

      // Error responses still come back as JSON
      if (!response.ok) {
        const errData = await response.json();
        // Pull back the user message since the request failed
        setMessages((prev) => prev.slice(0, -1));
        setErrorMessage(errData.error || "Something went wrong.");
        setGooseState("idle");
        return;
      }

      // Stream the response text chunk by chunk
      const reader = response.body?.getReader();
      if (!reader) {
        setMessages((prev) => prev.slice(0, -1));
        setErrorMessage("Something went wrong.");
        setGooseState("idle");
        return;
      }

      const decoder = new TextDecoder();
      let accumulated = "";

      // Switch from thinking dots to showing the streaming bubble
      setGooseState("idle");
      setStreamingText("");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setStreamingText(accumulated);
      }

      // Streaming complete: move the finished response into the messages array
      setStreamingText(null);

      if (!accumulated) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Hmm, I drew a blank. Try asking again!" },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: accumulated },
        ]);
      }

      // Update remaining questions estimate
      if (remainingQuestions === null) {
        setRemainingQuestions(19);
      } else if (remainingQuestions > 0) {
        setRemainingQuestions(remainingQuestions - 1);
      }
    } catch (fetchErr) {
      // Ignore abort errors (user closed the panel mid-stream)
      if (fetchErr instanceof DOMException && fetchErr.name === "AbortError") {
        return;
      }
      // Pull back the user message and show the error
      setMessages((prev) => prev.slice(0, -1));
      setStreamingText(null);
      setErrorMessage("Could not reach the AI. Check your connection.");
      setGooseState("idle");
    } finally {
      abortRef.current = null;
    }
  };

  const handleKeyDown = (keyEvent: React.KeyboardEvent) => {
    if (keyEvent.key === "Enter" && !keyEvent.shiftKey) {
      keyEvent.preventDefault();
      handleSend();
    }
  };

  const flightLabel = activeFlight
    ? `${activeFlight.callsign?.trim() || activeFlight.icao24}`
    : null;

  // Conversation is empty when no messages exist and nothing is streaming
  const isConversationEmpty =
    messages.length === 0 && streamingText === null && gooseState !== "thinking";

  return (
    <>
      {/* Fun fact tooltip */}
      {funFact && !isOpen && (
        <div className="fixed bottom-24 right-4 md:bottom-28 md:right-8 z-50 max-w-[220px] animate-fade-in">
          <div className="bg-surface-panel border-2 border-accent/40 rounded-xl px-3 py-2.5 text-[11px] text-text-secondary leading-relaxed shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
            <p className="text-[9px] uppercase tracking-widest text-accent font-heading mb-1">Fun fact</p>
            {funFact}
          </div>
          {/* Little triangle pointing to goose */}
          <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-surface-panel border-r-2 border-b-2 border-accent/40 rotate-45" />
        </div>
      )}

      {/* Goose FAB */}
      {!isOpen && (
        <button
          onClick={() => openChat()}
          className="fixed bottom-5 right-5 md:bottom-8 md:right-8 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-accent to-accent-frame flex items-center justify-center shadow-[0_4px_20px_rgba(249,115,22,0.4)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          aria-label="Open Hercules AI assistant"
        >
          <GooseMascot state={gooseState} size={40} />
        </button>
      )}

      {/* Chat panel */}
      {isOpen && (
        <div className="fixed bottom-0 right-0 left-0 md:bottom-8 md:right-8 md:left-auto md:w-[380px] z-50 flex flex-col max-h-[85vh] md:max-h-[520px] bg-surface-panel border border-border-subtle md:rounded-2xl rounded-t-2xl shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border-subtle shrink-0">
            <GooseMascot state={gooseState} size={32} />
            <div className="flex-1">
              <p className="font-heading text-text-primary text-sm font-semibold tracking-wide">Hercules Goose</p>
            </div>
            <button
              onClick={closeChat}
              className="w-7 h-7 rounded-lg bg-surface-card flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-card-hover transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          {/* Flight context bar */}
          {activeFlight && (
            <div className="px-4 py-2 bg-accent-wash border-b border-border-subtle shrink-0">
              <p className="text-[9px] uppercase tracking-widest text-accent font-heading">Viewing flight</p>
              <p className="text-[12px] text-text-secondary font-mono">
                {flightLabel}
                {activeFlight.altitude ? ` · ${Math.round(activeFlight.altitude * 3.28084).toLocaleString()} ft` : ""}
                {activeFlight.speed ? ` · ${Math.round(activeFlight.speed * 1.94384)} kts` : ""}
              </p>
            </div>
          )}

          {/* Chat body */}
          <div
            ref={chatBodyRef}
            className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3"
          >
            {/* Welcome state: shown only when no conversation has started */}
            {isConversationEmpty && (
              <div className="flex flex-col items-center justify-center py-6 gap-3">
                <GooseMascot state="idle" size={64} />
                <p className="text-text-secondary text-[12px] text-center leading-relaxed">
                  {activeFlight
                    ? `Ask me anything about ${flightLabel}`
                    : "Ask me about flights, airlines, aircraft, or aviation"
                  }
                </p>
              </div>
            )}

            {/* Conversation messages */}
            {messages.map((msg, msgIndex) =>
              msg.role === "user" ? (
                // User message bubble (right-aligned)
                <div key={msgIndex} className="flex justify-end">
                  <div className="bg-accent/15 rounded-xl rounded-tr-sm px-3.5 py-2.5 max-w-[85%]">
                    <p className="text-[13px] text-text-primary leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              ) : (
                // Assistant message bubble (left-aligned with goose icon)
                <div key={msgIndex} className="flex items-start gap-2.5">
                  <div className="shrink-0 mt-0.5">
                    <GooseMascot state="idle" size={28} />
                  </div>
                  <div className="bg-surface-card rounded-xl rounded-tl-sm px-3.5 py-2.5">
                    <p className="text-[13px] text-text-primary leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              )
            )}

            {/* Thinking indicator: shown after the user message while waiting for stream */}
            {gooseState === "thinking" && (
              <div className="flex items-start gap-2.5">
                <GooseMascot state="thinking" size={28} />
                <div className="bg-surface-card rounded-xl rounded-tl-sm px-3 py-2">
                  <div className="flex gap-1.5 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" style={{ animation: "dotPulse 1.2s infinite" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" style={{ animation: "dotPulse 1.2s infinite 0.3s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" style={{ animation: "dotPulse 1.2s infinite 0.6s" }} />
                  </div>
                </div>
              </div>
            )}

            {/* Streaming response: shown while chunks are arriving */}
            {streamingText !== null && (
              <div className="flex items-start gap-2.5">
                <div className="shrink-0 mt-0.5">
                  <GooseMascot state="idle" size={28} />
                </div>
                <div className="bg-surface-card rounded-xl rounded-tl-sm px-3.5 py-2.5">
                  <p className="text-[13px] text-text-primary leading-relaxed">
                    {streamingText || " "}
                  </p>
                </div>
              </div>
            )}

            {/* Error */}
            {errorMessage && (
              <div className="flex items-start gap-2.5">
                <div className="shrink-0 mt-0.5">
                  <GooseMascot state="idle" size={28} />
                </div>
                <div className="bg-danger-wash border border-danger/20 rounded-xl rounded-tl-sm px-3.5 py-2.5">
                  <p className="text-[13px] text-danger leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}
          </div>

          {/* Usage counter */}
          {remainingQuestions !== null && (
            <p className="text-[10px] text-text-secondary text-center py-1 shrink-0">
              {remainingQuestions} of 20 questions remaining today
            </p>
          )}

          {/* Input row */}
          <div className="flex items-center gap-2 px-3 py-3 border-t border-border-subtle shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={question}
              onChange={(changeEvent) => setQuestion(changeEvent.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={activeFlight ? `Ask about ${flightLabel}...` : "Ask about aviation..."}
              maxLength={500}
              disabled={gooseState === "thinking"}
              className="flex-1 bg-surface-card border border-border-subtle rounded-full px-4 py-2.5 text-base text-text-primary placeholder:text-text-muted outline-none focus:border-accent/50 transition-colors disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!question.trim() || gooseState === "thinking"}
              className="w-10 h-10 rounded-full bg-accent flex items-center justify-center hover:bg-accent-frame active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              aria-label="Send question"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}