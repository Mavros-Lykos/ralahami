"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LanguageCode, RalahamiState } from "@/lib/genui-schemas";
import { Coffee, FileSearch, ShieldAlert, CheckCircle2, Mic } from "lucide-react";

interface RalahamiAvatarCardProps {
  state: RalahamiState;
  caption?: string;
  language: LanguageCode;
  thinkingSteps: { step: string; status: string }[];
  activityLine: string;
}

const AVATAR_BY_STATE: Record<RalahamiState, string> = {
  idle: "/ralahami/ralahami-idle.jpg",
  listening: "/ralahami/ralahami-idle.jpg",
  thinking: "/ralahami/ralahami-thinking.jpg",
  reading_doc: "/ralahami/ralahami-thinking.jpg",
  alert: "/ralahami/ralahami-alert.jpg",
  ready: "/ralahami/ralahami-ready.jpg",
};

const MOOD_COPY: Record<RalahamiState, Record<LanguageCode, string>> = {
  idle: {
    en: "Take a breath, friend. Have some plain tea — tell me which office is stressing you out.",
    si: "කලබල වෙන්න එපා පුතා. තේ එකක් බීලා හිමීට කියන්න — මොන කාර්යාලයේ වැඩේද කරගන්න ඕනෙ?",
    ta: "பதட்டப்படாதீங்க. நிதானமா சொல்லுங்க — எந்த அரசு அலுவலக வேலையில் உதவி வேணும்?",
  },
  listening: {
    en: "I'm listening carefully — English, Sinhala, Singlish, or Tamil all work.",
    si: "මම අහගෙන ඉන්නේ — සිංහලෙන් හෝ ඉංග්‍රීසියෙන් කියන්න.",
    ta: "நான் கவனமாகக் கேட்கிறேன் — தமிழ் அல்லது ஆங்கிலத்தில் சொல்லுங்கள்.",
  },
  thinking: {
    en: "Hold on — adjusting my glasses and cross-checking the real counter rules...",
    si: "පොඩ්ඩක් ඉන්න — මම කණ්ණාඩිය දාලා හරි නීති ටික පරීක්ෂා කරනවා...",
    ta: "கொஞ்சம் இருங்க — உண்மையான விதிகளைச் சரிபார்த்துக் கொண்டிருக்கிறேன்...",
  },
  reading_doc: {
    en: "Reading your receipt / document carefully — checking what step you're stuck on...",
    si: "ඔයාගේ රිසිට් එක / ලේඛනය පරීක්ෂා කරමින් පවතිනවා...",
    ta: "உங்கள் ரசீதை கவனமாகப் படித்துக் கொண்டிருக்கிறேன்...",
  },
  alert: {
    en: "Wait! Don't catch that bus yet — I spotted a hidden trap citizens get stuck in!",
    si: "ඉන්න! දැන්ම යන්න එපා — මේකේ හැංගුණු උගුලක් තියෙනවා! පහළ අනතුරු ඇඟවීම බලන්න.",
    ta: "நில்லுங்க! இப்பவே கிளம்பாதீங்க — இங்கே ஒரு மறைமுக சிக்கல் இருக்கு!",
  },
  ready: {
    en: "All sorted! Your bag checklist and verified links are ready. Go with confidence!",
    si: "ඔක්කොම හරි! බෑග් එකට දාගන්න ඕනෙ දේවල් සහ හරි ලින්ක් ටික පහළින් ලෑස්තියි.",
    ta: "எல்லாம் தயார்! உங்கள் சரிபார்ப்புப் பட்டியலும் சரியான இணைப்புகளும் கீழே உள்ளன.",
  },
};

const STATE_BADGE: Record<
  RalahamiState,
  { label: string; colorClass: string; icon: React.ReactNode }
> = {
  idle: {
    label: "At the Civic Desk",
    colorClass: "bg-[#0F3D3E]/10 text-[#0F3D3E] border-[#0F3D3E]/20",
    icon: <Coffee className="w-3.5 h-3.5" />,
  },
  listening: {
    label: "Listening...",
    colorClass: "bg-teal-600/15 text-teal-800 border-teal-600/30",
    icon: <Mic className="w-3.5 h-3.5 animate-pulse" />,
  },
  thinking: {
    label: "Checking Files",
    colorClass: "bg-amber-500/15 text-amber-900 border-amber-500/30",
    icon: <FileSearch className="w-3.5 h-3.5 animate-pulse" />,
  },
  reading_doc: {
    label: "Scanning Document",
    colorClass: "bg-amber-500/15 text-amber-900 border-amber-500/30",
    icon: <FileSearch className="w-3.5 h-3.5 animate-pulse" />,
  },
  alert: {
    label: "Trap Spotted!",
    colorClass: "bg-[#C2410C]/15 text-[#9A3412] border-[#C2410C]/40",
    icon: <ShieldAlert className="w-3.5 h-3.5" />,
  },
  ready: {
    label: "All Set to Go",
    colorClass: "bg-[#15803D]/15 text-[#14532D] border-[#15803D]/30",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
};

export function RalahamiAvatarCard({
  state,
  caption,
  language,
  thinkingSteps,
  activityLine,
}: RalahamiAvatarCardProps) {
  const badge = STATE_BADGE[state];
  const imgSrc = AVATAR_BY_STATE[state];
  const displayCaption = caption || MOOD_COPY[state][language];

  const borderByState: Record<RalahamiState, string> = {
    idle: "border-[#E5DEC9] bg-gradient-to-br from-[#FBF7F0] to-[#F6EFE2]",
    listening: "border-teal-500/50 bg-gradient-to-br from-[#F3FAF8] to-[#E6F7F3]",
    thinking: "border-amber-500/50 bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/45",
    reading_doc: "border-amber-500/50 bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/45",
    alert: "border-[#C2410C]/50 bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5]/55",
    ready: "border-[#15803D]/40 bg-gradient-to-br from-[#F0FDF4] to-[#DCFCE7]/50",
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`rounded-3xl border-2 p-4 sm:p-5 shadow-sm transition-colors duration-300 ${borderByState[state]}`}
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5">
        <div className="relative shrink-0">
          {(state === "listening" || state === "thinking" || state === "reading_doc") && (
            <motion.span
              aria-hidden
              animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.15, 0.45] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className={`absolute -inset-1.5 rounded-3xl ${
                state === "listening" ? "bg-teal-400/35" : "bg-amber-400/35"
              }`}
            />
          )}

          <div
            className={`portrait-stage is-${state} relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-[#E5DEC9] bg-[#FBF7F0] shadow-md ${
              state === "idle" ? "animate-gentle-float" : ""
            } ${
              state === "alert"
                ? "ring-4 ring-amber-400/40"
                : state === "ready"
                ? "ring-4 ring-emerald-500/30"
                : ""
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={imgSrc}
                src={imgSrc}
                alt={`Ralahami ${state}`}
                initial={{ opacity: 0, scale: 0.94, filter: "saturate(0.8)" }}
                animate={{ opacity: 1, scale: 1, filter: "saturate(1)" }}
                exit={{ opacity: 0, scale: 1.03 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
            <span className="steam s1" aria-hidden />
            <span className="steam s2" aria-hidden />
            <span className="steam s3" aria-hidden />
            <span className="glint" aria-hidden />
            <span className="scanline" aria-hidden />
            <span className="wave-row" aria-hidden>
              <i className="wave-bar" />
              <i className="wave-bar" />
              <i className="wave-bar" />
              <i className="wave-bar" />
              <i className="wave-bar" />
            </span>
          </div>

          <AnimatePresence>
            {state === "ready" && (
              <motion.span
                key="stamp-ready"
                initial={{ scale: 1.7, opacity: 0, rotate: -18 }}
                animate={{ scale: 1, opacity: 1, rotate: -8 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                className="absolute -bottom-2 -right-2 rounded-lg border-2 border-[#15803D] bg-white px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#15803D] shadow-sm"
              >
                VERIFIED
              </motion.span>
            )}
            {state === "alert" && (
              <motion.span
                key="stamp-alert"
                initial={{ scale: 1.7, opacity: 0, rotate: 16 }}
                animate={{ scale: 1, opacity: 1, rotate: 6 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                className="absolute -bottom-2 -right-2 rounded-lg border-2 border-[#C2410C] bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#9A3412] shadow-sm"
              >
                HOLD ON!
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-lg font-bold tracking-tight text-[#1C1917]">
              Ralahami{" "}
              <span className="text-sm font-normal text-[#57534E]">
                · රාළහාමි · ராளஹாமி
              </span>
            </h2>
            <motion.span
              key={badge.label}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.colorClass}`}
            >
              {badge.icon}
              {badge.label}
            </motion.span>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={displayCaption}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-2 text-sm leading-relaxed text-[#292524] font-medium"
            >
              “{displayCaption}”
            </motion.p>
          </AnimatePresence>

          <p className="mt-2 flex items-center justify-center gap-2 text-xs font-semibold text-[#0F3D3E] sm:justify-start">
            <span className="pen-dot" aria-hidden />
            <AnimatePresence mode="wait">
              <motion.span
                key={activityLine}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
                className="activity-swap"
              >
                {activityLine}
              </motion.span>
            </AnimatePresence>
          </p>

          <AnimatePresence>
            {thinkingSteps.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-1.5 rounded-xl bg-white/85 border border-[#E5DEC9] px-3.5 py-2.5 text-left shadow-2xs overflow-hidden"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                  Ralahami’s Desk Check
                </p>
                {thinkingSteps.map((s, idx) => (
                  <motion.div
                    key={s.step + idx}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center gap-2 text-xs text-[#44403C]"
                  >
                    <span
                      className={
                        s.status === "done"
                          ? "text-[#15803D] font-bold"
                          : "pen-dot"
                      }
                      aria-hidden
                    >
                      {s.status === "done" ? "✓" : ""}
                    </span>
                    <span>{s.step}</span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
