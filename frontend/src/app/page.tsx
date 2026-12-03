"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  LanguageCode,
  RalahamiState,
  ReadinessPass,
} from "@/lib/genui-schemas";
import { streamRalahamiChat, uploadReceiptToRalahami } from "@/lib/api";
import { QUICK_SCENARIOS } from "@/data/quick-scenarios";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { CivicHeader } from "@/components/CivicHeader";
import { OfflinePassesDrawer } from "@/components/OfflinePassesDrawer";
import { RalahamiAvatarCard } from "@/components/RalahamiAvatarCard";
import { GenUIRenderer } from "@/components/GenUIRegistry";
import { ResponseFeedbackBar } from "@/components/ResponseFeedbackBar";
import {
  Camera,
  ExternalLink,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
} from "lucide-react";

interface ChatTurn {
  id: string;
  role: "user" | "ralahami";
  text: string;
  widgets: unknown[];
  citations: { title: string; url: string }[];
  guardrailNotice?: string;
}

export default function RalahamiHomePage() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [ralahamiState, setRalahamiState] = useState<RalahamiState>("idle");
  const [ralahamiCaption, setRalahamiCaption] = useState<string | undefined>(
    undefined
  );
  const [thinkingSteps, setThinkingSteps] = useState<
    { step: string; status: string }[]
  >([]);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [savedPasses, setSavedPasses] = useState<ReadinessPass[]>([]);
  const [showPassesDrawer, setShowPassesDrawer] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const userScrolledUpRef = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("ralahami_saved_passes") || "[]"
      );
      setSavedPasses(saved);
    } catch {
      // ignore
    }
  }, [showPassesDrawer]);

  useEffect(() => {
    if (!userScrolledUpRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [turns, ralahamiState]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isStreaming) return;

    userScrolledUpRef.current = false;
    setInput("");
    setThinkingSteps([]);
    setIsStreaming(true);

    const userTurnId = `u-${Date.now()}`;
    const botTurnId = `r-${Date.now() + 1}`;

    setTurns((prev) => [
      ...prev,
      { id: userTurnId, role: "user", text: clean, widgets: [], citations: [] },
      { id: botTurnId, role: "ralahami", text: "", widgets: [], citations: [] },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamRalahamiChat(
        {
          sessionId: "web-pwa-session",
          message: clean,
          language,
          ephemeralPrivacy: true,
        },
        {
          onPersonaState: ({ state, caption }) => {
            const validStates: RalahamiState[] = [
              "idle",
              "listening",
              "thinking",
              "reading_doc",
              "alert",
              "ready",
            ];
            if (validStates.includes(state as RalahamiState)) {
              setRalahamiState(state as RalahamiState);
            }
            setRalahamiCaption(caption);
          },
          onThinkingStep: (s) => {
            setThinkingSteps((prev) => [
              ...prev.filter((item) => item.step !== s.step),
              s,
            ]);
          },
          onGuardrailNotice: (notice) => {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === botTurnId ? { ...t, guardrailNotice: notice.message } : t
              )
            );
          },
          onGenUIWidget: (widget) => {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === botTurnId
                  ? { ...t, widgets: [...t.widgets, widget] }
                  : t
              )
            );
          },
          onTextDelta: (delta) => {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === botTurnId ? { ...t, text: t.text + delta } : t
              )
            );
          },
          onCitation: (cit) => {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === botTurnId &&
                !t.citations.some((c) => c.url === cit.url)
                  ? { ...t, citations: [...t.citations, cit] }
                  : t
              )
            );
          },
          onDone: ({ final_state }) => {
            if (final_state) {
              setRalahamiState(final_state as RalahamiState);
            }
            setIsStreaming(false);
          },
          onError: (err) => {
            setRalahamiState("alert");
            setRalahamiCaption(
              "Couldn't reach the Ralahami backend server — make sure FastAPI is running on port 8000!"
            );
            setTurns((prev) =>
              prev.map((t) =>
                t.id === botTurnId
                  ? {
                      ...t,
                      text: `Connection note: ${err}. Start the Python backend (\`uvicorn app.main:app --reload\`) and try again.`,
                    }
                  : t
              )
            );
            setIsStreaming(false);
          },
        },
        controller.signal
      );
    } catch {
      setIsStreaming(false);
    }
  };

  const { isListening, toggleVoiceInput } = useVoiceInput({
    language,
    onStartListening: () => setRalahamiState("listening"),
    onTranscript: (transcript) => {
      setInput(transcript);
      sendMessage(transcript);
    },
    onStopListening: () => setRalahamiState("idle"),
  });

  const stopGenerating = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setRalahamiState("idle");
    setRalahamiCaption(
      "Stopped right there — take your time and ask whenever ready."
    );
  };
  return (
    <div className="min-h-screen flex flex-col">
      <CivicHeader
        language={language}
        onLanguageChange={setLanguage}
        savedPassesCount={savedPasses.length}
        onTogglePassesDrawer={() => setShowPassesDrawer((v) => !v)}
      />

      <main
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-4 py-5 pb-36"
        onScroll={() => {
          userScrolledUpRef.current = true;
        }}
      >
        <OfflinePassesDrawer
          open={showPassesDrawer}
          passes={savedPasses}
          onClose={() => setShowPassesDrawer(false)}
          onWipeDeviceData={() => {
            localStorage.clear();
            setSavedPasses([]);
          }}
        />

        <RalahamiAvatarCard
          state={ralahamiState}
          caption={ralahamiCaption}
          language={language}
          thinkingSteps={thinkingSteps}
        />

      </main>
    </div>
  );
}
