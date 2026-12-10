"use client";

import { useState } from "react";
import { LanguageCode } from "@/lib/genui-schemas";

interface UseVoiceInputOptions {
  language: LanguageCode;
  onStartListening: () => void;
  onTranscript: (text: string) => void;
  onStopListening: () => void;
  onUnavailable?: () => void;
}

export function useVoiceInput({
  language,
  onStartListening,
  onTranscript,
  onStopListening,
  onUnavailable,
}: UseVoiceInputOptions) {
  const [isListening, setIsListening] = useState(false);

  const toggleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRec) {
      onUnavailable?.();
      return;
    }

    if (isListening) {
      setIsListening(false);
      onStopListening();
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRec as any)();
    recognition.lang =
      language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-LK";
    recognition.interimResults = false;

    setIsListening(true);
    onStartListening();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      onTranscript(transcript);
    };
    recognition.onerror = () => {
      setIsListening(false);
      onStopListening();
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  return { isListening, toggleVoiceInput };
}

