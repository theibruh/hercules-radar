"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { Flight } from "@/types/flight";

type AiChatContextShape = {
  isOpen: boolean;
  activeFlight: Flight | null;
  openChat: (flight?: Flight) => void;
  closeChat: () => void;
};

const AiChatContext = createContext<AiChatContextShape>({
  isOpen: false,
  activeFlight: null,
  openChat: () => {},
  closeChat: () => {},
});

export function AiChatProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFlight, setActiveFlight] = useState<Flight | null>(null);

  const openChat = useCallback((flight?: Flight) => {
    setActiveFlight(flight ?? null);
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
    setActiveFlight(null);
  }, []);

  return (
    <AiChatContext.Provider value={{ isOpen, activeFlight, openChat, closeChat }}>
      {children}
    </AiChatContext.Provider>
  );
}

export function useAiChat() {
  return useContext(AiChatContext);
}