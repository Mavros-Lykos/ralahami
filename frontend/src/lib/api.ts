import { LanguageCode } from "./genui-schemas";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

export interface StreamCallbacks {
  onPersonaState: (data: { state: string; caption: string }) => void;
  onThinkingStep: (data: { step: string; status: string }) => void;
  onTextDelta: (delta: string) => void;
  onGenUIWidget: (widget: unknown) => void;
  onCitation: (citation: { title: string; url: string }) => void;
  onGuardrailNotice: (notice: { message: string; blocked: boolean }) => void;
  onDone: (data: { final_state: string }) => void;
  onError: (err: string) => void;
}

export async function streamRalahamiChat(
  params: {
    sessionId: string;
    message: string;
    language: LanguageCode;
    ephemeralPrivacy: boolean;
  },
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch(`${API_BASE}/api/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_id: params.sessionId,
      message: params.message,
      language: params.language,
      ephemeral_privacy: params.ephemeralPrivacy,
    }),
    signal,
  });

  if (!response.ok || !response.body) {
    callbacks.onError(`Backend returned ${response.status}`);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      if (!block.trim()) continue;
      let eventName = "message";
      let dataStr = "";
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataStr += line.slice(5).trim();
        }
      }
      if (!dataStr) continue;
      try {
        const parsed = JSON.parse(dataStr);
        switch (eventName) {
          case "persona_state":
            callbacks.onPersonaState(parsed);
            break;
          case "thinking_step":
            callbacks.onThinkingStep(parsed);
            break;
          case "text_delta":
            callbacks.onTextDelta(parsed.delta ?? "");
            break;
          case "genui_widget":
            callbacks.onGenUIWidget(parsed);
            break;
          case "citation":
            callbacks.onCitation(parsed);
            break;
          case "guardrail_notice":
            callbacks.onGuardrailNotice(parsed);
            break;
          case "done":
            callbacks.onDone(parsed);
            break;
          case "error":
            callbacks.onError(parsed.message ?? "Unknown error");
            break;
        }
      } catch {
        // Ignore partial frames
      }
    }
  }
}
