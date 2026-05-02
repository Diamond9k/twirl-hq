// Twirl HQ — Office floor plan (procedurally generated)
// Tile-based map. Tile size = 32px. World grid = 64 cols × 40 rows = 2048×1280px.
//
// Tile codes:
//   '.' floor (corp wood)        ',' carpet (war room)        '~' carpet (exec)
//   '#' exterior wall            '|' interior wall vertical    '-' interior wall horizontal
//   'D' doorway (passable)       'W' window (collide, decor)
//   'd' desk (collidable)        'c' computer on desk (collide; visually "on top of" desk)
//   's' chair (collide, decor)   'b' bookshelf (collide)
//   'P' plant (collide)          't' coffee table (collide)
//   'k' KPI screen (interactive) 'm' mailbox (interactive)
//   'L' lobby logo (decor)       '$' wall sign (decor)
//   'X' CEO spawn marker (passable)
//   'r' rug accent (decor)
//   '1'..'9','A'..'F' agent anchor tiles (passable; NPC stands here facing south)

import type { AgentSlug } from "./agents";

export const TILE = 32;
export const MAP_COLS = 64;
export const MAP_ROWS = 40;
export const WORLD_W = MAP_COLS * TILE;
export const WORLD_H = MAP_ROWS * TILE;

type Grid = string[][];

export interface Room {
  id: string;
  label: string;
  x: number; // top-left col (inclusive)
  y: number; // top-left row (inclusive)
  w: number;
  h: number;
  carpet?: "warm" | "exec";
  doors: Array<{ side: "N" | "S" | "E" | "W"; offset: number }>;
}

// --- Floor plan ---------------------------------------------------------------
// Three horizontal bands separated by interior walls.
// Top band  (y=1..14): EXEC WING(west) | ENGINEERING(center) | PRODUCT&DESIGN(east)
// Lobby column on far west (y=1..20)
// Mid band  (y=16..21): MAIN HALL (corridor)  with WAR ROOM embedded east
// Bot band  (y=22..38): GROWTH&SUPPORT | TRUST&LEGAL | MAIL ROOM | FINANCE

export const ROOMS: Room[] = [
  { id: "lobby",          label: "LOBBY",            x: 1,  y: 1,  w: 11, h: 20, doors: [{ side: "E", offset: 10 }, { side: "S", offset: 5 }] },
  { id: "exec_wing",      label: "EXEC WING",        x: 13, y: 1,  w: 13, h: 14, carpet: "exec", doors: [{ side: "W", offset: 6 }, { side: "S", offset: 6 }] },
  { id: "engineering",    label: "ENGINEERING",      x: 27, y: 1,  w: 17, h: 14, doors: [{ side: "S", offset: 8 }] },
  { id: "product_design", label: "PRODUCT & DESIGN", x: 45, y: 1,  w: 17, h: 14, doors: [{ side: "S", offset: 8 }] },
  { id: "main_hall",      label: "MAIN HALL",        x: 13, y: 16, w: 28, h: 6,  doors: [] }, // open-plan corridor
  { id: "war_room",       label: "WAR ROOM",         x: 42, y: 16, w: 20, h: 6,  carpet: "warm", doors: [{ side: "W", offset: 3 }] },
  { id: "growth_support", label: "GROWTH & SUPPORT", x: 1,  y: 22, w: 13, h: 16, doors: [{ side: "N", offset: 6 }] },
  { id: "trust_legal",    label: "TRUST & LEGAL",    x: 15, y: 22, w: 13, h: 16, doors: [{ side: "N", offset: 6 }] },
  { id: "mail_room",      label: "MAIL ROOM",        x: 29, y: 22, w: 14, h: 16, doors: [{ side: "N", offset: 6 }] },
  { id: "finance",        label: "FINANCE",          x: 44, y: 22, w: 18, h: 16, doors: [{ side: "N", offset: 6 }] },
];

// Agent placements (slug -> col,row inside the world). The renderer paints the anchor char.
// Each agent gets a desk south of them so they're "behind" their desk facing the player.
export const AGENT_PLACEMENTS: Record<AgentSlug, { col: number; row: number; anchorChar: string }> = {
  // Exec wing (Chief of Staff + CTO)
  chief_of_staff: { col: 17, row: 5,  anchorChar: "1" },
  cto:            { col: 22, row: 5,  anchorChar: "2" },
  // Engineering (VP Mobile, VP Backend, Head Payments, Head DevOps)
  vp_mobile:      { col: 30, row: 5,  anchorChar: "3" },
  vp_backend:     { col: 35, row: 5,  anchorChar: "4" },
  head_payments:  { col: 30, row: 11, anchorChar: "5" },
  head_devops:    { col: 35, row: 11, anchorChar: "6" },
  // Product & Design (CPO, Head of Design)
  cpo:            { col: 49, row: 5,  anchorChar: "9" },
  head_design:    { col: 56, row: 5,  anchorChar: "*" },
  // War Room (Head of Data)
  head_data:      { col: 51, row: 19, anchorChar: "8" },
  // Growth & Support (CMO, Head Support)
  cmo:            { col: 5,  row: 26, anchorChar: "%" },
  head_support:   { col: 9,  row: 33, anchorChar: "^" },
  // Trust & Legal (Head Security, Head Trust, Head Legal)
  head_security:  { col: 19, row: 26, anchorChar: "7" },
  head_trust:     { col: 23, row: 30, anchorChar: "!" },
  head_legal:     { col: 19, row: 34, anchorChar: "@" },
  // Finance (CFO)
  cfo:            { col: 52, row: 28, anchorChar: "&" },
};

// CEO spawn — in lobby
export const CEO_SPAWN = { col: 6, row: 11 };

// KPI screen + mailbox + decorative interactables (col,row,kind)
export const KPI_BOARDS: Array<{ col: number; row: number }> = [
  { col: 47, row: 18 },
  { col: 50, row: 18 },
  { col: 53, row: 18 },
  { col: 56, row: 18 },
];
export const MAILBOXES: Array<{ col: number; row: number }> = [
  { col: 33, row: 26 }, { col: 36, row: 26 }, { col: 39, row: 26 },
  { col: 33, row: 30 }, { col: 36, row: 30 }, { col: 39, row: 30 },
];

// --- Build the grid -----------------------------------------------------------

const empty = (): Grid => {
  const g: Grid = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row: string[] = new Array(MAP_COLS).fill("#");
    g.push(row);
  }
  return g;
};

const inBounds = (c: number, r: number) =>
  c >= 0 && c < MAP_COLS && r >= 0 && r < MAP_ROWS;

const buildGrid = (): Grid => {
  const g = empty();

  // Carve room interiors
  for (const room of ROOMS) {
    const fill = room.carpet === "warm" ? "," : room.carpet === "exec" ? "~" : ".";
    for (let r = room.y; r < room.y + room.h; r++) {
      for (let c = room.x; c < room.x + room.w; c++) {
        if (!inBounds(c, r)) continue;
        g[r][c] = fill;
      }
    }
  }

  // Re-draw walls between rooms / map border
  // Mark every cell that is not inside ANY room as '#'. (Already true from empty(), but
  // we need it after carving overlapping rooms — we don't overlap, so this is a no-op.)

  // Add windows on the top wall (north side of top band)
  for (let c = 14; c < 26; c += 4) {
    if (inBounds(c, 0)) g[0][c] = "W";
  }
  for (let c = 28; c < 44; c += 4) {
    if (inBounds(c, 0)) g[0][c] = "W";
  }
  for (let c = 46; c < 62; c += 4) {
    if (inBounds(c, 0)) g[0][c] = "W";
  }

  // Carve doorways in walls
  for (const room of ROOMS) {
    for (const d of room.doors) {
      if (d.side === "N") {
        const c = room.x + d.offset;
        const r = room.y - 1;
        if (inBounds(c, r)) g[r][c] = "D";
        if (inBounds(c, r - 1)) {/* keep wall above */}
      } else if (d.side === "S") {
        const c = room.x + d.offset;
        const r = room.y + room.h;
        if (inBounds(c, r)) g[r][c] = "D";
      } else if (d.side === "W") {
        const c = room.x - 1;
        const r = room.y + d.offset;
        if (inBounds(c, r)) g[r][c] = "D";
      } else if (d.side === "E") {
        const c = room.x + room.w;
        const r = room.y + d.offset;
        if (inBounds(c, r)) g[r][c] = "D";
      }
    }
  }

  // The MAIN HALL must connect to LOBBY on the west and to all 4 lower rooms on the south.
  // It is a horizontal corridor; punch openings into the walls of every room that touches it.
  // (Already handled by door definitions above.)

  // Place lobby decor
  g[3][3] = "L";       // logo
  g[6][3] = "$";       // wall sign
  g[10][6] = "r";      // rug
  g[CEO_SPAWN.row][CEO_SPAWN.col] = "X"; // CEO spawn marker

  // Helper to safely place
  const put = (c: number, r: number, ch: string) => {
    if (inBounds(c, r)) g[r][c] = ch;
  };

  // Place agent NPCs + a desk in front of them (south side, so NPC faces player)
  for (const slug of Object.keys(AGENT_PLACEMENTS) as AgentSlug[]) {
    const p = AGENT_PLACEMENTS[slug];
    put(p.col, p.row, p.anchorChar);   // NPC anchor
    put(p.col, p.row + 1, "d");        // desk in front
    put(p.col + 1, p.row + 1, "c");    // computer on desk corner
    put(p.col, p.row - 1, "s");        // chair behind (decor, collidable)
  }

  // Bookshelves & plants in each room (cosmetic, collide)
  const decor = (c: number, r: number, ch: string) => {
    if (inBounds(c, r) && (g[r][c] === "." || g[r][c] === "~" || g[r][c] === ",")) {
      g[r][c] = ch;
    }
  };
  // Lobby
  decor(2, 2, "P");
  decor(10, 2, "P");
  decor(2, 19, "P");
  decor(10, 19, "P");
  decor(4, 5, "t");
  // Exec
  decor(14, 13, "b");
  decor(25, 13, "b");
  decor(14, 2, "P");
  decor(25, 2, "P");
  // Engineering
  decor(28, 13, "b");
  decor(43, 13, "b");
  decor(28, 2, "P");
  decor(43, 2, "P");
  // Product & Design
  decor(46, 13, "b");
  decor(61, 13, "b");
  decor(46, 2, "P");
  decor(61, 2, "P");
  // Main hall flair
  decor(15, 19, "P");
  decor(40, 19, "P");
  // Lower rooms accents
  decor(2, 36, "P");
  decor(13, 36, "P");
  decor(16, 36, "P");
  decor(27, 36, "P");
  decor(45, 36, "P");
  decor(61, 36, "P");
  decor(2, 23, "b");
  decor(16, 23, "b");
  decor(45, 23, "b");
  decor(61, 23, "b");

  // KPI boards in the war room
  for (const k of KPI_BOARDS) put(k.col, k.row, "k");

  // Mailboxes in mail room
  for (const m of MAILBOXES) put(m.col, m.row, "m");

  return g;
};

const GRID: Grid = buildGrid();

export const tileAt = (col: number, row: number): string => {
  if (!inBounds(col, row)) return "#";
  return GRID[row][col];
};

export const setTile = (col: number, row: number, ch: string) => {
  if (!inBounds(col, row)) return;
  GRID[row][col] = ch;
};

export const COLLIDERS = new Set<string>([
  "#", "|", "-", "W", "P", "d", "c", "s", "b", "t",
]);

export const ANCHOR_TO_SLUG: Record<string, AgentSlug> = (() => {
  const out: Record<string, AgentSlug> = {};
  (Object.keys(AGENT_PLACEMENTS) as AgentSlug[]).forEach((slug) => {
    out[AGENT_PLACEMENTS[slug].anchorChar] = slug;
  });
  return out;
})();

export const ROOM_LABELS = ROOMS.map((r) => ({
  x: r.x + Math.floor(r.w / 2),
  y: r.y + 1,
  text: r.label,
}));
