"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";

export type ThemeChoice = "light" | "dark" | "system";
export type TextScale = "md" | "lg" | "xl";
export type MotionChoice = "system" | "reduce";

type Appearance = {
  theme: ThemeChoice;
  text: TextScale;
  motion: MotionChoice;
  setTheme: (theme: ThemeChoice) => void;
  setText: (text: TextScale) => void;
  setMotion: (motion: MotionChoice) => void;
};

const AppearanceContext = createContext<Appearance>({
  theme: "system",
  text: "md",
  motion: "system",
  setTheme: () => {},
  setText: () => {},
  setMotion: () => {},
});

function readChoice<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  const saved = localStorage.getItem(key);
  return allowed.includes(saved as T) ? (saved as T) : fallback;
}

function paint(theme: ThemeChoice, text: TextScale, motion: MotionChoice) {
  const root = document.documentElement;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = theme === "dark" || (theme === "system" && systemDark) ? "dark" : "light";
  root.dataset.text = text;
  root.dataset.motion = motion;
}

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeChoice>("system");
  const [text, setTextState] = useState<TextScale>("md");
  const [motion, setMotionState] = useState<MotionChoice>("system");
  const themeRef = useRef(theme);
  const textRef = useRef(text);
  const motionRef = useRef(motion);
  themeRef.current = theme;
  textRef.current = text;
  motionRef.current = motion;

  useEffect(() => {
    const nextTheme = readChoice("ralahami-theme", ["light", "dark", "system"] as const, "system");
    const nextText = readChoice("ralahami-text", ["md", "lg", "xl"] as const, "md");
    const nextMotion = readChoice("ralahami-motion", ["system", "reduce"] as const, "system");
    setThemeState(nextTheme);
    setTextState(nextText);
    setMotionState(nextMotion);
    paint(nextTheme, nextText, nextMotion);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => paint(themeRef.current, textRef.current, motionRef.current);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const setTheme = (value: ThemeChoice) => {
    setThemeState(value);
    localStorage.setItem("ralahami-theme", value);
    paint(value, text, motion);
  };
  const setText = (value: TextScale) => {
    setTextState(value);
    localStorage.setItem("ralahami-text", value);
    paint(theme, value, motion);
  };
  const setMotion = (value: MotionChoice) => {
    setMotionState(value);
    localStorage.setItem("ralahami-motion", value);
    paint(theme, text, value);
  };

  return (
    <AppearanceContext.Provider value={{ theme, text, motion, setTheme, setText, setMotion }}>
      <MotionConfig reducedMotion={motion === "reduce" ? "always" : "user"}>{children}</MotionConfig>
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  return useContext(AppearanceContext);
}
