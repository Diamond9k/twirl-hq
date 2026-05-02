import { useEffect, useMemo, useRef, useState } from "react";
import Phaser from "phaser";
import nipplejs from "nipplejs";
type JoystickManager = ReturnType<typeof nipplejs.create>;
import { HQScene, type InteractTarget } from "../game/HQScene";
import { AGENTS, getAgent, type AgentSlug } from "../game/agents";
import DialogPanel from "../components/DialogPanel";
import KPIPanel from "../components/KPIPanel";
import InboxPanel from "../components/InboxPanel";
import HelpPanel from "../components/HelpPanel";

type ActiveOverlay =
  | { kind: "agent"; slug: AgentSlug }
  | { kind: "kpi" }
  | { kind: "mailbox" }
  | { kind: "help" }
  | null;

const isMobileViewport = () =>
  typeof window !== "undefined" && (window.innerWidth < 900 || "ontouchstart" in window);

export default function HQ() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<HQScene | null>(null);
  const joystickContainerRef = useRef<HTMLDivElement | null>(null);
  const joystickRef = useRef<JoystickManager | null>(null);

  const [overlay, setOverlay] = useState<ActiveOverlay>(null);
  const [proximityHint, setProximityHint] = useState<string | null>(null);
  const [showMobileControls, setShowMobileControls] = useState<boolean>(isMobileViewport());

  const sceneEvents = useMemo(
    () => ({
      onInteract: (t: InteractTarget) => {
        setOverlay(t.kind === "agent" ? { kind: "agent", slug: t.slug } : { kind: t.kind });
      },
      onProximity: (label: string | null) => setProximityHint(label),
    }),
    [],
  );

  // Mount Phaser
  useEffect(() => {
    if (!containerRef.current) return;
    if (gameRef.current) return;

    const scene = new HQScene(sceneEvents);
    sceneRef.current = scene;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      backgroundColor: "#1d1b18",
      pixelArt: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: "arcade",
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scene,
    };

    gameRef.current = new Phaser.Game(config);

    const onResize = () => {
      gameRef.current?.scale.refresh();
      setShowMobileControls(isMobileViewport());
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      gameRef.current?.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, [sceneEvents]);

  // Mount joystick (mobile only)
  useEffect(() => {
    if (!showMobileControls || !joystickContainerRef.current) return;
    if (joystickRef.current) return;

    const manager = nipplejs.create({
      zone: joystickContainerRef.current,
      mode: "static",
      position: { left: "70px", bottom: "70px" },
      color: "#f2c14e",
      size: 110,
      restOpacity: 0.7,
    });

    (manager as unknown as { on: (e: string, cb: (...args: unknown[]) => void) => void }).on(
      "move",
      (_evt: unknown, data: unknown) => {
        const d = data as { vector?: { x: number; y: number } };
        if (d.vector) sceneRef.current?.setJoystickVector(d.vector.x, -d.vector.y);
      },
    );
    (manager as unknown as { on: (e: string, cb: (...args: unknown[]) => void) => void }).on(
      "end",
      () => sceneRef.current?.setJoystickVector(0, 0),
    );

    joystickRef.current = manager;
    return () => {
      manager.destroy();
      joystickRef.current = null;
    };
  }, [showMobileControls]);

  // Pause Phaser keyboard input while an overlay is open (so typing doesn't move the CEO).
  useEffect(() => {
    const game = gameRef.current;
    if (!game) return;
    const kb = game.input.keyboard;
    if (!kb) return;
    if (overlay) kb.enabled = false;
    else kb.enabled = true;
  }, [overlay]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1d1b18] text-[#f4ecd8] select-none">
      {/* Phaser canvas */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* HUD: top bar */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 flex items-start justify-between p-3 z-20">
        <div
          className="pointer-events-auto rounded-md border-2 border-[#f2c14e] bg-[#1a120a]/90 px-3 py-2 backdrop-blur"
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10 }}
        >
          <div className="text-[#f2c14e]">TWIRL HQ</div>
          <div className="mt-1 text-[#f4ecd8] opacity-80" style={{ fontSize: 9 }}>
            Correctness over speed.
          </div>
        </div>
        <div
          className="pointer-events-auto rounded-md border-2 border-[#f2c14e] bg-[#1a120a]/90 px-3 py-2 backdrop-blur"
          style={{ fontFamily: "VT323, monospace", fontSize: 16 }}
        >
          <button
            className="text-[#f2c14e] hover:text-[#fff3d6]"
            onClick={() => setOverlay({ kind: "help" })}
          >
            ? Help / Roster
          </button>
        </div>
      </div>

      {/* Proximity hint (desktop center-bottom) */}
      {proximityHint && !overlay && (
        <div
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-10 rounded-md border-2 border-[#f2c14e] bg-[#1a120a]/90 px-3 py-2 backdrop-blur"
          style={{ fontFamily: "VT323, monospace", fontSize: 18, color: "#f2c14e" }}
        >
          {proximityHint} — press SPACE / tap
        </div>
      )}

      {/* Mobile joystick container */}
      {showMobileControls && (
        <>
          <div
            ref={joystickContainerRef}
            className="pointer-events-auto absolute bottom-0 left-0 z-30"
            style={{ width: 200, height: 200 }}
          />
          <button
            className="pointer-events-auto absolute bottom-10 right-8 z-30 h-20 w-20 rounded-full border-4 border-[#f2c14e] bg-[#1a120a]/90 active:scale-95 transition"
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 10, color: "#f2c14e" }}
            onClick={() => sceneRef.current?.triggerInteract()}
            aria-label="Interact"
          >
            TALK
          </button>
        </>
      )}

      {/* Overlays */}
      {overlay?.kind === "agent" && (
        <DialogPanel agent={getAgent(overlay.slug)} onClose={() => setOverlay(null)} />
      )}
      {overlay?.kind === "kpi" && <KPIPanel onClose={() => setOverlay(null)} />}
      {overlay?.kind === "mailbox" && <InboxPanel onClose={() => setOverlay(null)} />}
      {overlay?.kind === "help" && (
        <HelpPanel
          agents={AGENTS}
          onPickAgent={(slug) => setOverlay({ kind: "agent", slug })}
          onClose={() => setOverlay(null)}
        />
      )}
    </div>
  );
}
