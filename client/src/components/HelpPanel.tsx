import { useEffect } from "react";
import type { AgentDef, AgentSlug } from "../game/agents";

interface HelpPanelProps {
  agents: AgentDef[];
  onPickAgent: (slug: AgentSlug) => void;
  onClose: () => void;
}

const ROOM_NAMES: Record<string, string> = {
  exec_wing: "Exec Wing",
  engineering: "Engineering",
  product_design: "Product & Design",
  war_room: "War Room",
  growth_support: "Growth & Support",
  trust_legal: "Trust & Legal",
  finance: "Finance",
};

export default function HelpPanel({ agents, onPickAgent, onClose }: HelpPanelProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-3xl rounded-lg border-4 border-[#f2c14e] bg-[#1a120a] text-[#f4ecd8] shadow-2xl"
        style={{ fontFamily: "VT323, monospace" }}
      >
        <div className="flex items-center justify-between border-b-2 border-[#f2c14e]/60 px-4 py-3">
          <div
            className="text-[#f2c14e]"
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 12 }}
          >
            TWIRL HQ ▸ ROSTER & CONTROLS
          </div>
          <button
            className="rounded border-2 border-[#f2c14e] px-3 py-1 text-[#f2c14e] hover:bg-[#f2c14e]/10"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4" style={{ fontSize: 16 }}>
          <div>
            <div
              className="text-[#f2c14e] mb-2"
              style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10 }}
            >
              CONTROLS
            </div>
            <ul className="space-y-1 list-disc list-inside" style={{ fontSize: 16 }}>
              <li>WASD / Arrow keys — walk</li>
              <li>Space / Enter — talk to nearby officer or interact</li>
              <li>Click/tap an officer or KPI — interact</li>
              <li>Esc — close any panel</li>
              <li>Mobile: virtual joystick (left) + TALK button (right)</li>
            </ul>
            <div
              className="text-[#f2c14e] mt-4 mb-2"
              style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10 }}
            >
              ROOMS
            </div>
            <ul className="space-y-1 list-disc list-inside" style={{ fontSize: 16 }}>
              <li>Lobby — your spawn point</li>
              <li>Exec Wing — Chief of Staff, CTO</li>
              <li>Engineering — VP Mobile, VP Backend, Payments, DevOps</li>
              <li>Product & Design — CPO, Head of Design</li>
              <li>War Room — Head of Data + KPI boards</li>
              <li>Trust & Legal — Security, Trust, Legal</li>
              <li>Growth & Support — CMO, Head of Support</li>
              <li>Mail Room — your outbox</li>
              <li>Finance — CFO</li>
            </ul>
          </div>
          <div>
            <div
              className="text-[#f2c14e] mb-2"
              style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10 }}
            >
              OFFICERS (15)
            </div>
            <div className="max-h-[55vh] overflow-y-auto pr-2 space-y-1">
              {agents.map((a) => (
                <button
                  key={a.slug}
                  onClick={() => onPickAgent(a.slug)}
                  className="w-full text-left rounded border border-[#f2c14e]/30 bg-[#0d0905] hover:bg-[#3a2a1a] px-3 py-2 transition"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded"
                      style={{
                        background: `#${a.bodyColor.toString(16).padStart(6, "0")}`,
                        fontFamily: "'Press Start 2P', monospace",
                        fontSize: 8,
                        color: "#fff3d6",
                      }}
                    >
                      {a.number}
                    </span>
                    <span className="text-[#f2c14e]" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 9 }}>
                      {a.name.toUpperCase()}
                    </span>
                    <span className="opacity-80">— {a.title}</span>
                    <span className="ml-auto opacity-60" style={{ fontSize: 13 }}>
                      {ROOM_NAMES[a.room] ?? a.room}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
