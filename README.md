# Twirl HQ — CEO Operating Terminal (v1)

A top-down pixel-art Phaser 3 web game that serves as the CEO's interactive
operating terminal for **Twirl** (a P2P clothing rental marketplace). The CEO
walks around the company headquarters and talks to 15 AI-agent **officers**, each
of whom owns a real charter in the Twirl operating system.

The North Star: **correctness over speed.**

> v1 is the playable shell. Officer dialog is stubbed (messages are stored in
> `localStorage` and the agent replies with a fixed line). Phase 2 will wire each
> officer to its real Manus agent brain.

---

## Demo description — who's where

| Room              | Officers                                                                          |
| :---------------- | :-------------------------------------------------------------------------------- |
| Lobby             | Player spawn (CEO).                                                               |
| Exec Wing         | #1 Avery (Chief of Staff), #2 Rohan (CTO)                                         |
| Engineering       | #3 Mika (VP Mobile), #4 Dario (VP Backend), #5 Priya (Payments), #6 Theo (DevOps) |
| Product & Design  | #9 Linnea (CPO), #10 Juno (Head of Design)                                        |
| War Room          | #8 Nadia (Head of Data) + four KPI boards                                         |
| Trust & Legal     | #7 Yuki (Security), #13 Iris (Trust & Safety), #14 Marcus (Legal)                 |
| Growth & Support  | #11 Hazel (CMO), #12 Sage (Head of Support)                                       |
| Mail Room         | Six mailboxes — your outbox to officers                                           |
| Finance           | #15 Eleanor (CFO)                                                                 |

Number badges match `MENU.md` (use `/team` in the Manus coordinator chat to see
the same numbered list).

---

## Controls

| Action                     | Keyboard          | Mouse / Touch          |
| :------------------------- | :---------------- | :--------------------- |
| Move                       | WASD / Arrow keys | Virtual joystick (mobile, lower-left) |
| Talk / interact            | Space / Enter     | Tap the officer or the **TALK** button |
| Open roster & controls     | —                 | Click **? Help / Roster** (top-right) |
| Close any panel            | Esc               | Tap the **✕** button   |

Walking close to an officer surfaces a yellow prompt; press Space (or tap the
TALK button on mobile) to open the chat panel.

---

## Setup

### Prereqs
- Node 20+ (the dev environment uses 22.13)
- `pnpm` 10+

### Install & run
```bash
pnpm install
pnpm run dev          # http://localhost:3000
```

### Production build
```bash
pnpm run build
pnpm run start        # serves dist/
```

### Vercel deploy
The repo includes `vercel.json` configured for a static-site deploy of the
Vite output (`dist/public`). Push the repo to Vercel (via GitHub) and accept
the framework auto-detection. Build command: `pnpm run build`. Output dir:
`dist/public`.

---

## Architecture overview

```
client/
  index.html                Loads Google fonts (Press Start 2P + VT323) and
                            mounts #root.
  src/
    main.tsx                React entry.
    App.tsx                 Renders <HQ />.
    pages/HQ.tsx            Mounts Phaser, joystick, dialog overlays.
    game/
      agents.ts             Canonical roster (slug, name, title, mission, room,
                            sprite tint colors). Aligned 1:1 with /MENU.md.
      map.ts                Procedural floor plan. Defines rooms, doors, agent
                            anchors, KPI boards, mailboxes, CEO spawn. Builds
                            a 64×40 tile grid at module load.
      textures.ts           Procedural pixel-art tile + character generator.
                            Bakes every tile (wood floor, carpet, walls, desks,
                            computers, plants, etc.) and a 4-direction sprite
                            sheet per agent into the Phaser texture cache.
      HQScene.ts            Main Phaser scene: renders the world, handles
                            collisions, player input (WASD + virtual stick),
                            proximity prompts, click-to-interact, and emits
                            `onInteract` events to React.
    components/
      DialogPanel.tsx       Officer chat panel (mission + per-officer history
                            persisted in localStorage under
                            `twirl_hq_chat_<slug>`).
      KPIPanel.tsx          War-room KPI board overlay (placeholder data).
      InboxPanel.tsx        Mail-room overlay listing every CEO message.
      HelpPanel.tsx         Roster + control reference.
      ErrorBoundary.tsx     Top-level fallback UI.
```

### Why procedural tiles instead of a tileset PNG?
Free pixel-art tilesets (Kenney "Roguelike Modern City", Limezu's _Modern
Office_, etc. — see `CREDITS.md`) are excellent, but for v1 we wanted **zero
asset-license risk**, **zero binary bloat in git**, and a tightly controlled
palette aligned to the Twirl brand (warm wood + cream + Twirl gold accent).
Each tile is drawn once at scene start using HTML5 Canvas into a Phaser
RenderTexture, then reused as a regular sprite. Swapping in a real tileset
later is a one-file change in `textures.ts`.

### Data flow for a chat
1. Player walks within 56 px of an NPC → `HQScene.update` shows the proximity prompt and stores the candidate `InteractTarget`.
2. Player presses Space (or taps TALK / clicks the NPC) → scene emits `onInteract` to React.
3. React opens `<DialogPanel agent={...} />`.
4. The panel loads/saves history via `localStorage`. Sending a message currently appends a stub agent reply ("Message logged. The CEO platform will route this to me…").

---

## Extending v1

- **Wire real agents:** replace the stub reply in `DialogPanel.send()` with a `fetch` to your Manus coordinator. The slug is already on every chat record, so the routing layer can look up the right charter.
- **Live KPIs:** swap `KPIPanel.tsx` rows for a fetch from your data warehouse.
- **Real tilesets:** drop a Kenney/Limezu tileset under `client/src/assets/` *only after* converting it to a Phaser tilemap (Tiled JSON), or better, upload to the Manus static-asset CDN per the project's static-asset rules.
- **Save the player position** to `localStorage` so reloads preserve location.

---

## Asset credits

See [`CREDITS.md`](./CREDITS.md). All visuals in v1 are 100% original pixel art
generated procedurally in `client/src/game/textures.ts`. We list inspirations
and CC0/CC-BY tilesets we considered so future contributors can drop them in
without licensing surprises.

## License

MIT for the code in this repo. Charter content under `/home/ubuntu/twirl/agents/`
belongs to Twirl and is **not** included in this repository — only the missions
(short summaries) are embedded in `agents.ts` for in-game labels.
