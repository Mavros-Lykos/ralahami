"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  LanguageCode,
  RalahamiState,
  ReadinessPass,
} from "@/lib/genui-schemas";
import { fetchProcessCards, streamRalahamiChat, uploadReceiptToRalahami } from "@/lib/api";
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
import { PAGE_PORTRAITS, portraitForState } from "@/lib/ralahami-persona";
import {
  clearDeskThread,
  readDeskThread,
  writeDeskThread,
  type DeskTurn,
} from "@/lib/desk-thread";
import {
  Camera,
  ExternalLink,
  Globe2,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
} from "lucide-react";

type ChatTurn = DeskTurn;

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
  const [threadReady, setThreadReady] = useState(false);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [savedPasses, setSavedPasses] = useState<ReadinessPass[]>([]);
  const [showPassesDrawer, setShowPassesDrawer] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const [linkState, setLinkState] = useState<"online" | "offline" | "restored">("online");

  const activityLine = useDeskActivity(ralahamiState, language, thinkingSteps);
  const prevLanguageRef = useRef(language);
  const [langNote, setLangNote] = useState("");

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
  const composerRef = useRef<HTMLInputElement | null>(null);
  const languageRef = useRef(language);
  languageRef.current = language;
  const replyRef = useRef<HTMLDivElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const pinnedReplyRef = useRef<string | null>(null);
  const userScrolledUpRef = useRef(false);

  useEffect(() => {
    const saved = readDeskThread();
    if (saved) {
      setTurns(saved.turns);
      officeRef.current = saved.office;
      setRalahamiState(saved.ralahamiState);
      setRalahamiCaption(saved.ralahamiCaption);
    }
    setThreadReady(true);
  }, []);

  useEffect(() => {
    if (!threadReady) return;
    writeDeskThread({
      turns,
      office: officeRef.current,
      ralahamiState,
      ralahamiCaption,
    });
  }, [threadReady, turns, ralahamiState, ralahamiCaption]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("desk-scroll-lock");
    const syncViewport = () => {
      const view = window.visualViewport;
      const height = view?.height ?? window.innerHeight;
      const top = view?.offsetTop ?? 0;
      root.style.setProperty("--desk-height", `${Math.round(height)}px`);
      root.style.setProperty("--desk-top", `${Math.round(top)}px`);
    };
    syncViewport();
    window.visualViewport?.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);
    return () => {
      root.classList.remove("desk-scroll-lock");
      root.style.removeProperty("--desk-height");
      root.style.removeProperty("--desk-top");
      window.visualViewport?.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, []);

  const reloadPasses = () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("ralahami_saved_passes") || "[]"
      );
      setSavedPasses(saved);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    reloadPasses();
  }, [showPassesDrawer]);

  useEffect(() => {
    const openSaved = () => {
      reloadPasses();
      setShowPassesDrawer(true);
    };
    const goOffline = () => {
      setLinkState("offline");
      openSaved();
    };
    const goOnline = () => {
      setLinkState("restored");
      window.setTimeout(() => {
        setLinkState((current) => (current === "restored" ? "online" : current));
      }, 6000);
    };
    if (typeof navigator !== "undefined" && navigator.onLine === false) goOffline();
    if (new URLSearchParams(window.location.search).get("passes") === "1") openSaved();
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  useEffect(() => {
    const onChanged = () => reloadPasses();
    const onOpen = () => {
      reloadPasses();
      setShowPassesDrawer(true);
    };
    window.addEventListener("ralahami-passes-changed", onChanged);
    window.addEventListener("ralahami-open-passes", onOpen);
    return () => {
      window.removeEventListener("ralahami-passes-changed", onChanged);
      window.removeEventListener("ralahami-open-passes", onOpen);
    };
  }, []);

  useEffect(() => {
    const last = turns[turns.length - 1];
    if (!last || last.role !== "ralahami" || userScrolledUpRef.current) return;
    if (pinnedReplyRef.current === last.id) return;
    const target = replyRef.current;
    const scroller = threadRef.current;
    if (!target || !scroller) return;
    pinnedReplyRef.current = last.id;
    const top =
      target.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      12;
    scroller.scrollTo({ top: Math.max(0, top) });
  }, [turns]);

  useEffect(() => {
    if (prevLanguageRef.current === language) return;
    const previous = prevLanguageRef.current;
    prevLanguageRef.current = language;
    setLangNote(t.desk.langNext);

    setInput((current) => {
      const index = QUICK_SCENARIOS[previous].findIndex((item) => item.prompt === current);
      if (index < 0) return current;
      return QUICK_SCENARIOS[language][index]?.prompt ?? current;
    });

    if (turns.length === 0) return;

    let cancelled = false;
    (async () => {
      const snapshot = turns;
      const nextTurns = [...snapshot];
      for (let i = 0; i < nextTurns.length; i += 1) {
        const turn = nextTurns[i];
        if (turn.role !== "ralahami" || turn.widgets.length === 0) continue;
        const journey = turn.widgets.find(
          (w) =>
            typeof w === "object" &&
            w !== null &&
            (w as { widget_type?: string }).widget_type === "journey_planner"
        ) as { service_id?: string; branch_id?: string; evidence?: string } | undefined;
        const anyService = turn.widgets.find(
          (w) => typeof w === "object" && w !== null && (w as { service_id?: string }).service_id
        ) as { service_id?: string } | undefined;
        const serviceId = journey?.service_id || anyService?.service_id;
        if (!serviceId) continue;
        const priorUser = [...nextTurns.slice(0, i)].reverse().find((item) => item.role === "user");
        try {
          const rebuilt = await fetchProcessCards(
            serviceId,
            language,
            journey?.branch_id,
            priorUser?.text
          );
          if (cancelled) return;
          const extras = turn.widgets.filter((w) => {
            if (typeof w !== "object" || w === null) return false;
            const type = (w as { widget_type?: string }).widget_type;
            return type === "validated_banner" || type === "receipt_diagnosis";
          });
          nextTurns[i] = {
            ...turn,
            widgets: [...rebuilt.widgets, ...extras],
            citations: rebuilt.citations.length ? rebuilt.citations : turn.citations,
            text: rebuilt.intro || turn.text,
          };
        } catch {
          // Keep the streamed cards; labels still follow the new language.
        }
      }
      if (!cancelled) setTurns(nextTurns);
    })();

    return () => {
      cancelled = true;
    };
    // Relocalize when the header language changes, using the turns present at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const sendMessage = async (textToSend: string, forceKeepOffice = false) => {
    const clean = textToSend.trim();
    if (!clean || isStreaming) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setLinkState("offline");
      reloadPasses();
      setShowPassesDrawer(true);
      setVoiceNote(t.desk.offlineAsk);
      return;
    }
    const keepOffice =
      forceKeepOffice ||
      /^(what|which|show|can this|documents|fee|fees|hours|where)\b/i.test(clean);
    if (!keepOffice) {
      officeRef.current = {};
    }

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
          language: languageRef.current,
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
          onError: (err) => {
            const limited = err.includes("Too many desk requests");
            setRalahamiState("alert");
            setRalahamiCaption(
              limited
                ? err
                : "The desk line dropped. Check you are online, then ask again — tea stays poured."
            );
            setTurns((prev) =>
              prev.map((t) =>
                t.id === botTurnId
                  ? {
                      ...t,
                      text: limited
                        ? err
                        : "The desk could not be reached. Check that you are online and try again.",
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
    onUnavailable: () => setVoiceNote(t.desk.voiceMissing),
  });

  const stopGenerating = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setRalahamiState("idle");
    setRalahamiCaption(
      "Pen down. The tea is still warm — ask again when you are ready."
    );
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setRalahamiState("reading_doc");
    setRalahamiCaption(
      "Reading glasses on. Fine print first — I am not storing the photo."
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
      setRalahamiCaption("Receipt matched. Read the warnings before you catch any bus.");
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
      setRalahamiCaption("That photo is too fuzzy for these glasses — try a clearer shot.");
      setTurns((prev) =>
        prev.map((t) =>
          t.id === botTurnId
            ? {
                ...t,
                text: "That photo is too fuzzy for these glasses. Send a clear JPEG, PNG, or WebP under 8MB — no need to crop out the fine print.",
              }
            : t
        )
      );
    }
  };

  return (
    <div className="desk-viewport flex min-w-0 flex-col">
      <CivicHeader
        savedPassesCount={savedPasses.length}
        onTogglePassesDrawer={() => setShowPassesDrawer((v) => !v)}
      />

      <main id="main" className="site-main flex max-w-3xl min-h-0 min-w-0 flex-1 flex-col">
        {linkState === "offline" ? (
          <div
            role="status"
            className="mx-3 mt-3 rounded-xl border border-[#e8c97a] bg-[#fdf3e3] px-4 py-3 text-sm text-[#7c2d12] sm:mx-4"
          >
            <p className="font-semibold">{t.desk.offlineTitle}</p>
            <p className="mt-1 leading-6">{t.desk.offlineBody}</p>
            <button
              type="button"
              onClick={() => {
                reloadPasses();
                setShowPassesDrawer(true);
              }}
              className="mt-2 font-semibold underline underline-offset-4"
            >
              {t.cards.savedPasses}
            </button>
          </div>
        ) : null}
        {linkState === "restored" ? (
          <div
            role="status"
            className="mx-3 mt-3 rounded-xl border border-[#bfd6c2] bg-[#eef5ee] px-4 py-3 text-sm font-semibold text-[#1b4d2e] sm:mx-4"
          >
            {t.desk.onlineAgain}
          </div>
        ) : null}
        <OfflinePassesDrawer
          open={showPassesDrawer}
          passes={savedPasses}
          onClose={() => setShowPassesDrawer(false)}
          onWipeDeviceData={() => {
            localStorage.clear();
            clearDeskThread();
            setSavedPasses([]);
            setTurns([]);
            officeRef.current = {};
            setThinkingSteps([]);
            setRalahamiState("idle");
            setRalahamiCaption(undefined);
          }}
        />

        {turns.length === 0 && (
          <p className="mx-3 mt-3 rounded-full border border-[#dccfb2] bg-[#f1ecdf] px-3 py-1.5 text-center text-[11px] font-medium text-[#3d5a50] sm:mx-4 sm:text-xs">
            {t.desk.stampIndependent}
          </p>
        )}

        <div
          ref={threadRef}
          className="desk-thread py-3 sm:py-4"
          onScroll={(event) => {
            const node = event.currentTarget;
            const distanceFromEnd = node.scrollHeight - node.scrollTop - node.clientHeight;
            userScrolledUpRef.current = distanceFromEnd > 80;
          }}
        >
        {turns.length === 0 && (
          <div className="flex min-h-0 flex-col items-center justify-start px-1 py-4 text-center sm:justify-center sm:px-4 sm:py-8">
            <div className="portrait-stage is-idle animate-gentle-float relative">
              <div className="absolute -inset-3 rounded-[2rem] border border-[#dccfb2] bg-[#fffdf7] shadow-[0_18px_40px_-24px_rgba(19,44,38,0.45)]" aria-hidden />
              <img
                src={PAGE_PORTRAITS.deskEmpty}
                alt=""
                className="relative h-28 w-28 rounded-[1.5rem] border-4 border-white object-cover shadow-inner sm:h-36 sm:w-36"
              />
              <span className="steam" /><span className="steam s2" /><span className="steam s3" />
            </div>
            <p className="reveal mt-5 max-w-md font-display text-base leading-7 text-[#132c26] sm:mt-7 sm:text-lg sm:leading-8 md:text-xl" style={{ animationDelay: "120ms" }}>
              {t.desk.greet}
            </p>
            <p className="reveal mt-2 max-w-sm text-sm leading-6 text-[#3d5a50]" style={{ animationDelay: "200ms" }}>
              {t.desk.photoNote}
            </p>
            <p className="reveal mt-6 max-w-lg text-sm font-semibold text-[#132c26]" style={{ animationDelay: "220ms" }}>
              {t.desk.teachHeading}
            </p>
            <p className="reveal mt-1 max-w-lg text-sm leading-6 text-[#3d5a50]" style={{ animationDelay: "230ms" }}>
              {t.desk.teachHint}
            </p>
            <ul className="reveal mt-6 w-full max-w-lg space-y-2 text-left" style={{ animationDelay: "240ms" }}>
              {[
                { Icon: Mic, text: t.desk.hintVoice },
                { Icon: Camera, text: t.desk.hintPhoto },
                { Icon: Globe2, text: t.desk.hintLang },
              ].map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-3 rounded-xl border border-[#dccfb2] bg-[#fffdf7] px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1ecdf] text-[#0e4a3c]">
                    <Icon className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <span className="text-sm leading-5 text-[#3d5a50]">{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 grid w-full max-w-lg gap-2.5 sm:grid-cols-2">
              {QUICK_SCENARIOS[language].map((item, i) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    setInput(item.prompt);
                    composerRef.current?.focus();
                  }}
                  style={{ animationDelay: `${280 + i * 70}ms` }}
                  className="reveal group flex min-h-[3.25rem] flex-col items-stretch gap-1 rounded-xl border border-[#dccfb2] bg-[#fffdf7] px-4 py-3.5 text-left shadow-[0_1px_2px_rgba(19,44,38,0.05)] transition active:scale-[0.99] hover:-translate-y-0.5 hover:border-[#0e4a3c] hover:shadow-[0_8px_20px_-10px_rgba(14,74,60,0.35)]"
                  aria-label={`${t.desk.teachFill}: ${item.title}`}
                >
                  <span className="flex items-center justify-between gap-3 text-base font-medium text-[#132c26] sm:text-sm">
                    {item.title}
                    <span aria-hidden className="text-[#b8a77f] transition group-hover:translate-x-0.5 group-hover:text-[#0e4a3c]">→</span>
                  </span>
                  <span className="text-xs leading-5 text-[#3d5a50]">{item.subtitle}</span>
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
              className={`flex scroll-mt-3 ${turn.role === "user" ? "justify-end" : "items-start gap-3"} ${
                turn.id === turns[turns.length - 1]?.id ? "" : ""
              }`}
            >
              {turn.role === "user" ? (
                <CitizenNote text={turn.text} />
              ) : (
                <>
                  <span
                    className={`portrait-stage mt-1 relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-[#dccfb2] ${
                      ralahamiState === "alert"
                        ? "is-alert"
                        : ralahamiState === "ready"
                          ? "is-ready"
                          : ralahamiState === "listening"
                            ? "is-listening"
                            : ralahamiState === "thinking" || ralahamiState === "reading_doc"
                              ? "is-thinking"
                              : "is-idle"
                    }`}
                  >
                    <img
                      src={portraitForState(ralahamiState)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <span className="glint" aria-hidden />
                    <span className="wave-row" aria-hidden>
                      <span className="wave-bar" /><span className="wave-bar" /><span className="wave-bar" /><span className="wave-bar" /><span className="wave-bar" />
                    </span>
                  </span>
                  <div className="min-w-0 flex-1 space-y-3">
                  {turn.guardrailNotice && (
                    <p className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c97a] bg-[#fdf3e3] px-3 py-1 text-xs text-[#7c2d12]">
                      <Lock className="h-3 w-3" />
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
                      onQuickPrompt={(prompt) => sendMessage(prompt, true)}
                    />
                  ) : null}

                  {turn.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs text-[#6b857a]">{t.desk.sources}</span>
                      {turn.citations.map((cit) => (
                        <a
                          key={cit.url}
                          href={cit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[#dccfb2] bg-[#fffdf7] px-2.5 py-0.5 text-[11px] font-medium text-[#0e4a3c] transition hover:border-[#0e4a3c]"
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

      <footer className="footer-safe shrink-0 border-t border-[#dccfb2] bg-[#faf7ef]/95 backdrop-blur-sm">
        <div className="site-main max-w-3xl py-2.5 sm:py-3">
          <div className="mb-2 flex min-w-0 items-center justify-between gap-2 text-xs text-[#6b857a]">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className={`portrait-stage relative h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-[#dccfb2] ${
                  ralahamiState === "alert"
                    ? "is-alert"
                    : ralahamiState === "ready"
                      ? "is-ready"
                      : ralahamiState === "listening"
                        ? "is-listening"
                        : ralahamiState === "thinking" || ralahamiState === "reading_doc"
                          ? "is-thinking"
                          : "is-idle"
                }`}
                aria-hidden
              >
                <img
                  src={portraitForState(ralahamiState)}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <span className="steam s1" />
                <span className="glint" />
              </span>
              <span
                key={ralahamiCaption || activityLine}
                className="activity-swap min-w-0 flex-1 truncate text-[#3d5a50]"
                title={ralahamiCaption || activityLine}
              >
                {isStreaming || ralahamiCaption
                  ? ralahamiCaption || activityLine
                  : activityLine}
              </span>
            </div>
            {turns.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTurns([]);
                  officeRef.current = {};
                  setThinkingSteps([]);
                  setRalahamiState("idle");
                  setRalahamiCaption(undefined);
                  clearDeskThread();
                }}
                className="touch-target-sm inline-flex shrink-0 items-center gap-1 rounded-md px-2 hover:bg-[#f1ecdf] hover:text-[#132c26]"
                aria-label={t.desk.newChat}
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden min-[400px]:inline">{t.desk.newChat}</span>
              </button>
            )}
          </div>
          {voiceNote ? (
            <p className="mb-2 rounded-lg border border-[#e8c97a] bg-[#fdf3e3] px-3 py-1.5 text-sm text-[#7c2d12]" role="status">
              {voiceNote}
            </p>
          ) : null}
          {langNote ? (
            <p className="mb-2 text-xs leading-5 text-[#3d5a50]" role="status">
              {langNote}
            </p>
          ) : null}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className={`composer-shell desk-composer ${isStreaming ? "is-writing" : ""} rounded-2xl border border-[#dccfb2] bg-[#fffdf7] p-1.5 shadow-[0_4px_16px_-8px_rgba(19,44,38,0.2)] transition focus-within:border-[#0e4a3c] focus-within:shadow-[0_6px_24px_-10px_rgba(14,74,60,0.4)] sm:p-2`}
          >
            {isStreaming ? <span aria-hidden className="composer-ink" /> : null}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleReceiptUpload}
            />
            <div className="desk-composer-input-row">
              <input
                ref={composerRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.desk.message}
                aria-label={t.desk.message}
                className="min-h-11 min-w-0 flex-1 rounded-xl bg-transparent px-2 py-2.5 text-base text-[#132c26] placeholder:text-[#6b857a] focus:outline-none"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopGenerating}
                  className="touch-target touch-target-square inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#9a3412] px-2.5 text-xs font-bold text-white transition hover:bg-[#7c2d12 min-[480px]:px-3"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span className="hidden min-[480px]:inline">Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="touch-target touch-target-square inline-flex shrink-0 rounded-xl bg-[#0e4a3c] text-white shadow-[0_4px_12px_-4px_rgba(10,53,44,0.5)] transition hover:bg-[#0a352c] hover:shadow-[0_6px_16px_-4px_rgba(10,53,44,0.6)] disabled:opacity-35 disabled:shadow-none"
                  aria-label={t.desk.send}
                >
                  <Send className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="desk-composer-tools justify-center min-[480px]:justify-start">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={t.desk.photo}
                title={t.desk.photoNote}
                className="touch-target touch-target-square shrink-0 rounded-xl text-[#0e4a3c] transition hover:bg-[#f1ecdf]"
              >
                <Camera className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-label={t.desk.speak}
                className={`touch-target touch-target-square shrink-0 rounded-xl transition ${
                  isListening
                    ? "bg-[#9a3412] text-white"
                    : "text-[#0e4a3c] hover:bg-[#f1ecdf]"
                }`}
              >
                {isListening ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </button>
            </div>
          </form>
          <p className="mt-2 hidden text-center text-[11px] leading-4 text-[#6b857a] sm:block">{t.desk.photoNote}</p>
        </div>
      </footer>
    </div>
  );
}
