import type { LanguageCode } from "@/lib/genui-schemas";

export function speechLang(language: LanguageCode): string {
  if (language === "si") return "si-LK";
  if (language === "ta") return "ta-LK";
  return "en-LK";
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking(): void {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
}

export function speakText(text: string, language: LanguageCode | string): boolean {
  if (!canSpeak() || !text.trim()) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text.trim());
  const lang =
    typeof language === "string" && language.includes("-")
      ? language
      : speechLang(language as LanguageCode);
  utter.lang = lang;
  utter.rate = 0.92;
  const prefix = lang.slice(0, 2).toLowerCase();
  const voice = window.speechSynthesis
    .getVoices()
    .find((item) => item.lang.toLowerCase().startsWith(prefix));
  if (voice) utter.voice = voice;
  window.speechSynthesis.speak(utter);
  return true;
}

/** First two sentences, or a short clip, for hearing the answer at the counter. */
export function shortSpokenAnswer(text: string, maxChars = 420): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [clean];
  const clip = sentences.slice(0, 2).join(" ").trim();
  if (clip.length <= maxChars) return clip;
  return `${clean.slice(0, maxChars).trim()}…`;
}
