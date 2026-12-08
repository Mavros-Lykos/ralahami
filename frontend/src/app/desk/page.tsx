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
import { GenUIStack } from "@/components/GenUIRegistry";
import { ResponseFeedbackBar } from "@/components/ResponseFeedbackBar";
import { useDeskActivity } from "@/components/chat/useDeskActivity";
import { useI18n } from "@/lib/i18n";
import {
  CitizenNote,
  DeskCompose,
  PaperReply,
} from "@/components/chat/GenerativeThread";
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
  const { language, t } = useI18n();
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

  const activityLine = useDeskActivity(ralahamiState, language, thinkingSteps);

  const abortRef = useRef<AbortController | null>(null);
  const officeRef = useRef<{ serviceId?: string; branchId?: string }>({});
  const sessionRef = useRef("");
  if (!sessionRef.current && typeof window !== "undefined") {
    const key = "ralahami-tab-session";
    const existing = window.sessionStorage.getItem(key);
    if (existing) {
      sessionRef.current = existing;
    } else {
      const created = window.crypto.randomUUID();
      window.sessionStorage.setItem(key, created);
      sessionRef.current = created;
    }
  }
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replyRef = useRef<HTMLDivElement | null>(null);
  const pinnedReplyRef = useRef<string | null>(null);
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
    const last = turns[turns.length - 1];
    if (!last || last.role !== "ralahami" || userScrolledUpRef.current) return;
    if (pinnedReplyRef.current === last.id) return;
    pinnedReplyRef.current = last.id;
    replyRef.current?.scrollIntoView({ block: "start" });
  }, [turns]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isStreaming) return;

    userScrolledUpRef.current = false;
    pinnedReplyRef.current = null;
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
          sessionId: sessionRef.current || "tab",
          message: clean,
          language,
          ephemeralPrivacy: true,
          serviceId: officeRef.current.serviceId,
          branchId: officeRef.current.branchId,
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
            if (widget && typeof widget === "object") {
              const card = widget as { service_id?: string; branch_id?: string };
              if (card.service_id) officeRef.current.serviceId = card.service_id;
              if (card.branch_id) officeRef.current.branchId = card.branch_id;
            }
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
          onError: () => {
            setRalahamiState("alert");
            setRalahamiCaption("The desk could not be reached. Check that you are online and try again.");
            setTurns((prev) =>
              prev.map((t) =>
                t.id === botTurnId
                  ? {
                      ...t,
                      text: "The desk could not be reached. Check that you are online and try again.",
                    }
                  : t
              )
            );
          },
        },
        controller.signal
      );
    } catch {
      if (!controller.signal.aborted) {
        setRalahamiState("alert");
        setTurns((prev) =>
          prev.map((t) =>
            t.id === botTurnId
              ? {
                  ...t,
                  text: "The desk could not be reached. Check that you are online and try again.",
                }
              : t
          )
        );
      }
    } finally {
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
        text: file.name,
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
      setRalahamiCaption("I could not read that photo.");
      setTurns((prev) =>
        prev.map((t) =>
          t.id === botTurnId
            ? {
                ...t,
                text: "I could not read that photo. Use a clear JPEG, PNG, or WebP under 8MB.",
              }
            : t
        )
      );
    }
  };

  return (
    <div className="flex h-dvh flex-col">
      <CivicHeader
        savedPassesCount={savedPasses.length}
        onTogglePassesDrawer={() => setShowPassesDrawer((v) => !v)}
      />

      <main id="main" className="mx-auto flex w-full max-w-3xl min-h-0 flex-1 flex-col">
        <OfflinePassesDrawer
          open={showPassesDrawer}
          passes={savedPasses}
          onClose={() => setShowPassesDrawer(false)}
          onWipeDeviceData={() => {
            localStorage.clear();
            setSavedPasses([]);
          }}
        />

        <div
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
          onScroll={(event) => {
            const node = event.currentTarget;
            const nearTop = node.scrollTop < 48;
            if (!nearTop) userScrolledUpRef.current = true;
          }}
        >
        {turns.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <img
              src="/ralahami/ralahami-idle.jpg"
              alt=""
              className="h-28 w-28 rounded-2xl object-cover"
            />
            <p className="mt-4 max-w-sm text-base leading-7 text-[#143028]">
              {t.desk.greet}
            </p>
            <div className="mt-5 flex max-w-md flex-wrap justify-center gap-2">
                {QUICK_SCENARIOS[language].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => sendMessage(item.prompt)}
                    className="text-sm text-[#0e4a3c] underline underline-offset-4"
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>
        )}

        <div className="space-y-6">
          {turns.map((turn) => (
            <div
              key={turn.id}
              ref={
                turn.role === "user" &&
                turns[turns.length - 1]?.role === "ralahami" &&
                turns[turns.length - 2]?.id === turn.id
                  ? replyRef
                  : undefined
              }
              className={`flex scroll-mt-3 ${turn.role === "user" ? "justify-end" : "items-start gap-3"}`}
            >
              {turn.role === "user" ? (
                <CitizenNote text={turn.text} />
              ) : (
                <>
                  <img
                    src={
                      ralahamiState === "alert"
                        ? "/ralahami/ralahami-alert.jpg"
                        : ralahamiState === "ready"
                          ? "/ralahami/ralahami-ready.jpg"
                          : ralahamiState === "thinking" || ralahamiState === "reading_doc"
                            ? "/ralahami/ralahami-thinking.jpg"
                            : "/ralahami/ralahami-idle.jpg"
                    }
                    alt=""
                    className="mt-1 h-8 w-8 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-3">
                  {turn.guardrailNotice && (
                    <p className="text-xs text-[#57534E]">
                      <Lock className="mr-1 inline h-3 w-3" />
                      {turn.guardrailNotice}
                    </p>
                  )}

                  {!turn.text && isStreaming && <DeskCompose />}

                  {turn.text && (
                    <PaperReply
                      text={turn.text}
                      writing={isStreaming && turn.id === turns[turns.length - 1]?.id}
                    />
                  )}

                  {turn.widgets.length > 0 ? (
                    <GenUIStack
                      widgets={turn.widgets}
                      language={language}
                      onQuickPrompt={sendMessage}
                    />
                  ) : null}

                  {turn.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs text-[#78716C]">{t.desk.sources}</span>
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
                </>
              )}
            </div>
          ))}
        </div>

        </div>
      </main>

      <footer className="shrink-0 border-t border-[#c5ddd0] bg-[#f7faf8]">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-xs text-[#78716C]">
            <span className="truncate">{isStreaming ? activityLine : "Ralahami"}</span>
            {turns.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTurns([]);
                  officeRef.current = {};
                  setThinkingSteps([]);
                  setRalahamiState("idle");
                  setRalahamiCaption(undefined);
                }}
                className="inline-flex items-center gap-1 hover:text-[#1C1917]"
              >
                <RotateCcw className="h-3 w-3" />
                {t.desk.newChat}
              </button>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-end gap-2"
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
              title="Upload a photo of the paper"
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
              placeholder={t.desk.message}
              className="min-h-11 flex-1 rounded-3xl bg-white px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none"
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
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0F3D3E] text-white hover:bg-[#0B2D2E] disabled:opacity-40 cursor-pointer"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      </footer>
    </div>
  );
}
