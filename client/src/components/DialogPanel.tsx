import { useEffect, useMemo, useRef, useState } from "react";
import type { AgentDef } from "../game/agents";

interface ChatMsg {
  role: "ceo" | "agent";
  text: string;
  ts: number;
}

const storageKey = (slug: string) => `twirl_hq_chat_${slug}`;

const loadHistory = (slug: string): ChatMsg[] => {
  try {
    const raw = localStorage.getItem(storageKey(slug));
    if (!raw) return [];
    const v = JSON.parse(raw) as ChatMsg[];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

const saveHistory = (slug: string, msgs: ChatMsg[]) => {
  try {
    localStorage.setItem(storageKey(slug), JSON.stringify(msgs));
  } catch {
    /* ignore */
  }
};

interface DialogPanelProps {
  agent: AgentDef;
  onClose: () => void;
}

export default function DialogPanel({ agent, onClose }: DialogPanelProps) {
  const [history, setHistory] = useState<ChatMsg[]>(() => loadHistory(agent.slug));
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHistory(loadHistory(agent.slug));
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [agent.slug]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  // ESC to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const greeting = useMemo<ChatMsg>(
    () => ({
      role: "agent",
      ts: 0,
      text: `Hi CEO — I'm ${agent.name}, your ${agent.title}. ${agent.mission} What do you need?`,
    }),
    [agent],
  );

  const send = () => {
    const text = input.trim();
    if (!text) return;
    const now = Date.now();
    const next: ChatMsg[] = [
      ...history,
      { role: "ceo", text, ts: now },
      {
        role: "agent",
        text:
          "Message logged. The CEO platform will route this to me. (v1 stub — real Manus agent wiring lands in a later phase.)",
        ts: now + 1,
      },
    ];
    setHistory(next);
    saveHistory(agent.slug, next);
    setInput("");
  };

  const clear = () => {
    setHistory([]);
    saveHistory(agent.slug, []);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  const allMsgs = history.length === 0 ? [greeting] : [greeting, ...history];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-6">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-2xl rounded-lg border-4 border-[#f2c14e] bg-[#1a120a] shadow-2xl"
        style={{ fontFamily: "VT323, monospace" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#f2c14e]/60 px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded border-2 border-[#f2c14e]"
              style={{ background: `#${agent.bodyColor.toString(16).padStart(6, "0")}` }}
            >
              <span
                className="text-xs"
                style={{ fontFamily: "'Press Start 2P', monospace", color: "#fff3d6" }}
              >
                #{agent.number}
              </span>
            </div>
            <div>
              <div
                className="text-lg text-[#f2c14e]"
                style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 12 }}
              >
                {agent.name}
              </div>
              <div className="text-sm text-[#f4ecd8]/80" style={{ fontSize: 16 }}>
                {agent.title} · slug: <code className="text-[#f2c14e]">{agent.slug}</code>
              </div>
            </div>
          </div>
          <button
            className="rounded border-2 border-[#f2c14e] px-3 py-1 text-[#f2c14e] hover:bg-[#f2c14e]/10"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Mission */}
        <div className="px-4 py-3 border-b-2 border-[#f2c14e]/30 text-[#f4ecd8]/90" style={{ fontSize: 16 }}>
          <span className="text-[#f2c14e]" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 9 }}>
            MISSION ▸
          </span>{" "}
          {agent.mission}
        </div>

        {/* Conversation */}
        <div ref={scrollRef} className="max-h-[40vh] overflow-y-auto px-4 py-3 space-y-2 text-[#f4ecd8]" style={{ fontSize: 18 }}>
          {allMsgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === "ceo" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded px-3 py-2 ${
                  m.role === "ceo"
                    ? "bg-[#f2c14e] text-[#1a120a]"
                    : "bg-[#3a2a1a] text-[#f4ecd8] border border-[#f2c14e]/30"
                }`}
              >
                <div className="opacity-70 text-xs" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 8 }}>
                  {m.role === "ceo" ? "CEO" : agent.name.toUpperCase()}
                </div>
                <div>{m.text}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="border-t-2 border-[#f2c14e]/60 p-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder={`Type a message to ${agent.name}…  (Enter to send, Shift+Enter for newline, Esc to close)`}
            rows={2}
            className="w-full resize-none rounded bg-[#0d0905] border-2 border-[#f2c14e]/60 px-3 py-2 text-[#f4ecd8] outline-none focus:border-[#f2c14e]"
            style={{ fontFamily: "VT323, monospace", fontSize: 18 }}
          />
          <div className="mt-2 flex items-center justify-between">
            <button
              onClick={clear}
              className="text-sm text-[#f4ecd8]/60 hover:text-[#f2c14e]"
              style={{ fontSize: 14 }}
            >
              clear history
            </button>
            <button
              onClick={send}
              className="rounded border-2 border-[#f2c14e] bg-[#f2c14e] px-4 py-1 text-[#1a120a] hover:bg-[#fff3d6] transition"
              style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10 }}
            >
              SEND TO {agent.name.toUpperCase()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
