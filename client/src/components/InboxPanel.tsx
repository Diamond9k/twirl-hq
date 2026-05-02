import { useEffect, useMemo } from "react";
import { AGENTS } from "../game/agents";

interface ChatMsg {
  role: "ceo" | "agent";
  text: string;
  ts: number;
}

interface InboxItem {
  agentSlug: string;
  agentName: string;
  agentTitle: string;
  lastMessage: string;
  count: number;
  ts: number;
}

const loadAll = (): InboxItem[] => {
  const items: InboxItem[] = [];
  for (const a of AGENTS) {
    try {
      const raw = localStorage.getItem(`twirl_hq_chat_${a.slug}`);
      if (!raw) continue;
      const arr = JSON.parse(raw) as ChatMsg[];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      const ceoMsgs = arr.filter((m) => m.role === "ceo");
      if (ceoMsgs.length === 0) continue;
      const last = ceoMsgs[ceoMsgs.length - 1];
      items.push({
        agentSlug: a.slug,
        agentName: a.name,
        agentTitle: a.title,
        lastMessage: last.text,
        count: ceoMsgs.length,
        ts: last.ts,
      });
    } catch {
      /* ignore */
    }
  }
  return items.sort((a, b) => b.ts - a.ts);
};

export default function InboxPanel({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const items = useMemo(() => loadAll(), []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-2xl rounded-lg border-4 border-[#f2c14e] bg-[#1a120a] text-[#f4ecd8] shadow-2xl"
        style={{ fontFamily: "VT323, monospace" }}
      >
        <div className="flex items-center justify-between border-b-2 border-[#f2c14e]/60 px-4 py-3">
          <div
            className="text-[#f2c14e]"
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 12 }}
          >
            MAIL ROOM ▸ OUTBOX
          </div>
          <button
            className="rounded border-2 border-[#f2c14e] px-3 py-1 text-[#f2c14e] hover:bg-[#f2c14e]/10"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="px-4 py-3" style={{ fontSize: 18 }}>
          <div className="opacity-70 mb-3" style={{ fontSize: 14 }}>
            Messages you've sent to your officers (stored locally in this browser). v1 stub —
            real Manus routing arrives in a later phase.
          </div>
          {items.length === 0 ? (
            <div className="opacity-70 italic">
              No messages yet. Walk over to an officer and press SPACE to talk.
            </div>
          ) : (
            <div className="space-y-2 max-h-[55vh] overflow-y-auto">
              {items.map((it) => (
                <div
                  key={it.agentSlug}
                  className="rounded border border-[#f2c14e]/40 bg-[#0d0905] px-3 py-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-[#f2c14e]" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 9 }}>
                      → {it.agentName.toUpperCase()} ({it.agentTitle})
                    </div>
                    <div className="opacity-60" style={{ fontSize: 12 }}>
                      {new Date(it.ts).toLocaleString()} · {it.count} msg{it.count !== 1 && "s"}
                    </div>
                  </div>
                  <div className="mt-1 line-clamp-2">{it.lastMessage}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
