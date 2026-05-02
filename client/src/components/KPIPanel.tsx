import { useEffect } from "react";

interface KPIRow {
  label: string;
  value: string;
  delta: string;
  good: boolean;
}

const ROWS: KPIRow[] = [
  { label: "Active Renters (UA)", value: "0", delta: "—", good: true },
  { label: "Listings Posted", value: "0", delta: "—", good: true },
  { label: "Rentals Approved (7d)", value: "0", delta: "—", good: true },
  { label: "GMV (7d)", value: "$0", delta: "—", good: true },
  { label: "Affiliate Sign-ups", value: "0", delta: "—", good: true },
  { label: "P0 Bugs Open", value: "—", delta: "—", good: true },
  { label: "Stripe Backend", value: "NOT BUILT", delta: "blocking", good: false },
  { label: "Conversation Screen", value: "MISSING", delta: "blocking", good: false },
  { label: "Deployment rollbacks", value: "0", delta: "target: 0", good: true },
];

export default function KPIPanel({ onClose }: { onClose: () => void }) {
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
        className="relative w-full max-w-2xl rounded-lg border-4 border-[#36c179] bg-[#0d3b66] text-[#f4ecd8] shadow-2xl"
        style={{ fontFamily: "VT323, monospace" }}
      >
        <div className="flex items-center justify-between border-b-2 border-[#36c179]/60 px-4 py-3">
          <div
            className="text-[#36c179]"
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 12 }}
          >
            WAR ROOM ▸ KPI BOARD
          </div>
          <button
            className="rounded border-2 border-[#36c179] px-3 py-1 text-[#36c179] hover:bg-[#36c179]/10"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="px-4 py-3" style={{ fontSize: 18 }}>
          <div className="opacity-70 mb-2" style={{ fontSize: 14 }}>
            Placeholder data — Head of Data (Nadia) will wire live analytics.
          </div>
          <table className="w-full">
            <thead
              className="text-[#36c179]"
              style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 9 }}
            >
              <tr className="border-b border-[#36c179]/30">
                <th className="text-left py-2">METRIC</th>
                <th className="text-right py-2">VALUE</th>
                <th className="text-right py-2">DELTA</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label} className="border-b border-[#36c179]/15">
                  <td className="py-2">{r.label}</td>
                  <td className="text-right py-2">
                    <span className={r.good ? "text-[#36c179]" : "text-[#ff7a59]"}>
                      {r.value}
                    </span>
                  </td>
                  <td className="text-right py-2 opacity-80" style={{ fontSize: 14 }}>
                    {r.delta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
