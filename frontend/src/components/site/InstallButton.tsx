"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export function InstallButton() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return <p className="text-sm font-semibold text-[#14532D]">Ralahami is on this device.</p>;
  }

  if (!promptEvent) {
    return (
      <p className="max-w-sm text-sm leading-relaxed text-[#3d5a50]">
        On a phone, open the browser menu and choose Add to Home Screen. The installed app opens the desk. Saved passes stay on this device and can be opened when you are offline.
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={() => promptEvent.prompt()}
      className="rounded-xl bg-[#0e4a3c] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0a352c]"
    >
      Install Ralahami
    </button>
  );
}
