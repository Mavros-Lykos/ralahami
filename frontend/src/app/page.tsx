"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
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
              {QUICK_SCENARIOS[language].map((item, idx) => (
                <motion.button
                  key={item.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.28 }}
                  whileHover={{ y: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => sendMessage(item.prompt)}
                  className="group flex flex-col items-start rounded-2xl border border-[#DFD7C5] bg-white p-4 text-left shadow-xs transition-colors hover:border-[#0F3D3E] hover:shadow-md cursor-pointer"
                >
                  <span className="rounded-full bg-[#F3ECE0] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F3D3E] group-hover:bg-[#0F3D3E] group-hover:text-white transition-colors">
                    {item.badge}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-[#1C1917]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#57534E]">{item.subtitle}</p>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        <div className="space-y-5">
          {turns.map((turn) => (
            <motion.div
              key={turn.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex flex-col gap-3 ${
                turn.role === "user" ? "items-end" : "items-start"
              }`}
            >
              {turn.role === "user" ? (
                <div className="max-w-[85%] rounded-2xl rounded-br-xs bg-[#0F3D3E] px-4 py-3 text-sm text-white shadow-sm">
                  {turn.text}
                </div>
              ) : (
                <div className="w-full space-y-3">
                  {turn.guardrailNotice && (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D3E]/25 bg-[#F3FAF8] px-3 py-1 text-[11px] font-semibold text-[#0F3D3E]">
                      <Lock className="w-3 h-3" />
                      {turn.guardrailNotice}
                    </div>
                  )}

                  {!turn.text && turn.widgets.length === 0 && isStreaming && (
                    <div className="rounded-2xl border border-[#E5DEC9] bg-white/80 p-4 space-y-2.5 animate-pulse">
                      <div className="h-3 w-2/3 rounded-full bg-[#EFE7D6]" />
                      <div className="h-3 w-1/2 rounded-full bg-[#EFE7D6]" />
                    </div>
                  )}

                  {turn.text && (
                    <div className="rounded-2xl rounded-tl-xs border border-[#E5DEC9] bg-white px-4 py-3.5 text-sm leading-relaxed text-[#1C1917] shadow-xs">
                      {turn.text}
                    </div>
                  )}

                  {turn.widgets.map((widget, wIdx) => (
                    <GenUIRenderer
                      key={wIdx}
                      index={wIdx}
                      rawWidget={widget}
                      language={language}
                      onQuickPrompt={sendMessage}
                    />
                  ))}

                  {turn.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                        Official Sources:
                      </span>
                      {turn.citations.map((cit) => (
                        <a
                          key={cit.url}
                          href={cit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[#D6CFC0] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#0F3D3E] hover:underline"
                        >
                          {cit.title.replace(/^https?:\/\//, "").slice(0, 36)}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))}
                    </div>
                  )}

                  {turn.text && !isStreaming && (() => {
                    // Extract service metadata from journey_planner widget if present
                    const jp = turn.widgets.find(
                      (w) =>
                        typeof w === "object" &&
                        w !== null &&
                        (w as { widget_type?: string }).widget_type === "journey_planner"
                    ) as
                      | {
                          service_id?: string;
                          service_title?: string;
                          steps?: { step_number: number; title: string }[];
                        }
                      | undefined;

                    return (
                      <ResponseFeedbackBar
                        serviceId={jp?.service_id || "general"}
                        topicTitle={jp?.service_title || "Ralahami Civic Guidance"}
                        responseSummary={turn.text}
                        stepsPreview={
                          jp?.steps?.map((s) => `Step ${s.step_number}: ${s.title}`) || []
                        }
                        sourceUrls={turn.citations.map((c) => c.url)}
                        language={language}
                      />
                    );
                  })()}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <div ref={bottomRef} />
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-30 border-t border-[#E5DEC9] bg-[#FBF7F0]/95 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-[11px] text-[#57534E]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F3D3E]">
              <Lock className="w-3 h-3 text-[#15803D]" />
              Zero-Leak Privacy Always Active: NIC/Passport/Mobile auto-masked · Photos never stored
            </span>
            {turns.length > 0 && (
              <button
                onClick={() => {
                  setTurns([]);
                  setThinkingSteps([]);
                  setRalahamiState("idle");
                  setRalahamiCaption(undefined);
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#0F3D3E] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                New Desk Inquiry
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 rounded-2xl border-2 border-[#D6CFC0] bg-white p-1.5 shadow-sm focus-within:border-[#0F3D3E]"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleReceiptUpload}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload receipt, letter, or wall QR photo"
              className="rounded-xl p-2.5 text-[#0F3D3E] hover:bg-[#F3ECE0] cursor-pointer"
            >
              <Camera className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              title="Speak in English, Sinhala, or Tamil"
              className={`rounded-xl p-2.5 cursor-pointer transition ${
                isListening
                  ? "bg-red-100 text-red-700 animate-pulse"
                  : "text-[#0F3D3E] hover:bg-[#F3ECE0]"
              }`}
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "si"
                  ? "ඕනෑම රජයේ වැඩක් ගැන අහන්න (උදා: EPF ගන්න, ඉඩම් ඔප්පු, TIN, විභාග සහතික)..."
                  : language === "ta"
                  ? "எந்தவொரு அரசு சேவை பற்றியும் கேளுங்கள் (EPF, நிலப் பத்திரம், வரி, சான்றிதழ்)..."
                  : "Ask about ANY Sri Lankan gov workload — e.g. 'How do I claim EPF?', 'Register business at ROC', 'A/L MFA attestation'..."
              }
              className="flex-1 bg-transparent px-2 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={stopGenerating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C2410C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#9A3412] cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D3E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B2D2E] disabled:opacity-40 cursor-pointer"
              >
                Ask
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>
      </footer>
    </div>
  );
}
