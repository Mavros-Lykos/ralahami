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

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setRalahamiState("reading_doc");
    setRalahamiCaption(
      "Putting on my reading glasses to inspect your receipt / notice..."
    );
    setThinkingSteps([
      { step: `Scanning ${file.name} in RAM (not stored)`, status: "running" },
    ]);

    const userTurnId = `u-${Date.now()}`;
    const botTurnId = `r-${Date.now() + 1}`;
    setTurns((prev) => [
      ...prev,
      {
        id: userTurnId,
        role: "user",
        text: `📸 Uploaded document: ${file.name}`,
        widgets: [],
        citations: [],
      },
      { id: botTurnId, role: "ralahami", text: "", widgets: [], citations: [] },
    ]);

    try {
      const res = await uploadReceiptToRalahami(
        file,
        input || "What should I do next?",
        true
      );
      setThinkingSteps([
        { step: `Scanned ${file.name} in RAM (not stored)`, status: "done" },
        { step: "Matched extracted department to official workflow", status: "done" },
      ]);
      setRalahamiState((res.persona_state as RalahamiState) || "alert");
      setRalahamiCaption("Found exactly what this receipt means — read the warnings!");
      setTurns((prev) =>
        prev.map((t) =>
          t.id === botTurnId
            ? {
                ...t,
                text: res.ralahami_message,
                widgets: [res.diagnosis, ...(res.widgets || [])],
              }
            : t
        )
      );
    } catch {
      setRalahamiState("alert");
      setRalahamiCaption(
        "Could not read that image — try a clearer photo or check backend connection."
      );
    }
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

        {turns.length === 0 && (
          <section className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0F3D3E]">
                  Ask About ANY Sri Lankan Government Service, Permit, Tax, Land, or Office
                </p>
                <p className="text-xs text-[#57534E]">
                  Type or speak any workload below (ROC company reg, IRD TIN, EPF/ETF, Land Registry, GN letters, visas) — or start from a common headache:
                </p>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F3D3E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B2D2E] cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                Scan Any Receipt / Letter
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {QUICK_SCENARIOS[language].map((item) => (
                <button
                  key={item.title}
                  onClick={() => sendMessage(item.prompt)}
                  className="group flex flex-col items-start rounded-2xl border border-[#DFD7C5] bg-white p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#0F3D3E] hover:shadow-md cursor-pointer"
                >
                  <span className="rounded-full bg-[#F3ECE0] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F3D3E] group-hover:bg-[#0F3D3E] group-hover:text-white transition">
                    {item.badge}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-[#1C1917]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#57534E]">{item.subtitle}</p>
                </button>
              ))}
            </div>
          </section>
        )}
        <div ref={bottomRef} />
      </main>
    </div>
  );
}
