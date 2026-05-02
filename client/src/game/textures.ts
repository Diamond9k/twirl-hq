// Twirl HQ — Procedural pixel-art tile + sprite generator.
// All tiles are produced into Phaser Texture cache via Graphics drawn into a
// hidden RenderTexture. Tile size = 32. Style: warm Stardew-style loft.

import Phaser from "phaser";

export const TILE = 32;

export const PALETTE = {
  floorWood1: 0xb98a5e,
  floorWood2: 0xa8784e,
  floorWoodGrain: 0x8b5a3c,
  carpetWarm: 0xb35c4a,
  carpetWarmDark: 0x8a3f30,
  carpetExec: 0x6c7a89,
  carpetExecDark: 0x4f5a66,
  wallLight: 0xe8d8b8,
  wallShadow: 0xb8a07a,
  wallTrim: 0x6a4a2a,
  windowSky: 0x7fb4c2,
  windowFrame: 0x4a3a2a,
  desk: 0x8a5a3c,
  deskDark: 0x5a3a1f,
  deskTop: 0xa8784e,
  computerBody: 0x2a2a2a,
  computerScreen: 0x6cc6ff,
  chair: 0x3a3a3a,
  chairAccent: 0x6a6a6a,
  bookshelf: 0x4a2f1a,
  bookshelfBooks1: 0xc04a3a,
  bookshelfBooks2: 0x3a7ac0,
  bookshelfBooks3: 0xc0a83a,
  plantPot: 0x8a4a2a,
  plantLeaves: 0x4f8a4a,
  plantLeavesDark: 0x2f5a2a,
  table: 0x8a5a3c,
  kpiFrame: 0x222222,
  kpiScreen: 0x0d3b66,
  kpiAccent: 0x36c179,
  mailbox: 0x4a4a4a,
  mailboxAccent: 0xd4a017,
  rug: 0xd4a07a,
  rugAccent: 0x8a4a2a,
  logoBg: 0x2c2c2c,
  logoText: 0xf2c14e,
  signBg: 0xf4ecd8,
  signText: 0x4a2a1a,
  ceoBody: 0x3a5a8a,
  ceoSkin: 0xf2c1a0,
  ceoHair: 0x2a1a0a,
  outline: 0x1a120a,
  highlight: 0xfff3d6,
  shadow: 0x000000,
};

const colorHex = (c: number) =>
  "#" + c.toString(16).padStart(6, "0");

// Helper: paint a tile-sized canvas via a draw callback and register as texture.
const makeTile = (
  scene: Phaser.Scene,
  key: string,
  draw: (ctx: CanvasRenderingContext2D) => void,
  size = TILE,
) => {
  if (scene.textures.exists(key)) return;
  const canvas = scene.textures.createCanvas(key, size, size)!;
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  canvas.refresh();
};

// Pixel helper
const px = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: number,
) => {
  ctx.fillStyle = colorHex(c);
  ctx.fillRect(x, y, w, h);
};

// --- Floor tiles --------------------------------------------------------------
const drawWoodFloor = (ctx: CanvasRenderingContext2D, variant: number) => {
  const base = variant % 2 === 0 ? PALETTE.floorWood1 : PALETTE.floorWood2;
  px(ctx, 0, 0, TILE, TILE, base);
  // plank seam
  px(ctx, 0, 0, TILE, 1, PALETTE.floorWoodGrain);
  px(ctx, 0, 16, TILE, 1, PALETTE.floorWoodGrain);
  // grain dots (deterministic)
  const grains: Array<[number, number]> = [
    [4, 6], [11, 9], [21, 4], [27, 13], [7, 21], [16, 25], [24, 28],
  ];
  for (const [gx, gy] of grains) {
    px(ctx, (gx + variant) % TILE, (gy + variant * 3) % TILE, 1, 1, PALETTE.floorWoodGrain);
  }
  // subtle highlight stripe
  px(ctx, 0, 1, TILE, 1, 0xc99a6e);
};

const drawCarpet = (ctx: CanvasRenderingContext2D, base: number, dark: number) => {
  px(ctx, 0, 0, TILE, TILE, base);
  // weave pattern
  for (let y = 0; y < TILE; y += 4) {
    for (let x = 0; x < TILE; x += 4) {
      px(ctx, x + ((y / 4) % 2) * 2, y, 2, 2, dark);
    }
  }
  // border highlight every 8
  for (let i = 0; i < TILE; i += 8) {
    px(ctx, i, 0, 1, 1, 0xffffff & 0xfff3d6);
  }
};

// --- Walls --------------------------------------------------------------------
const drawWall = (ctx: CanvasRenderingContext2D) => {
  px(ctx, 0, 0, TILE, TILE, PALETTE.wallLight);
  // brick courses
  for (let y = 0; y < TILE; y += 8) {
    px(ctx, 0, y, TILE, 1, PALETTE.wallShadow);
    const offset = (y / 8) % 2 === 0 ? 0 : 8;
    for (let x = offset; x < TILE; x += 16) {
      px(ctx, x, y, 1, 8, PALETTE.wallShadow);
    }
  }
  // base trim
  px(ctx, 0, TILE - 4, TILE, 4, PALETTE.wallTrim);
  px(ctx, 0, TILE - 5, TILE, 1, PALETTE.shadow);
};

const drawWindow = (ctx: CanvasRenderingContext2D) => {
  drawWall(ctx);
  // window frame
  px(ctx, 4, 4, TILE - 8, TILE - 12, PALETTE.windowFrame);
  px(ctx, 6, 6, TILE - 12, TILE - 16, PALETTE.windowSky);
  // mullions
  px(ctx, TILE / 2 - 1, 6, 2, TILE - 16, PALETTE.windowFrame);
  px(ctx, 6, TILE / 2 - 1, TILE - 12, 2, PALETTE.windowFrame);
  // glint
  px(ctx, 8, 8, 3, 1, 0xffffff & 0xeaffff);
};

const drawDoor = (ctx: CanvasRenderingContext2D) => {
  // door is passable; render as floor + door arch behind
  px(ctx, 0, 0, TILE, TILE, PALETTE.floorWood1);
  // top arch
  px(ctx, 4, 0, TILE - 8, 4, PALETTE.wallTrim);
  // welcome mat
  px(ctx, 6, TILE - 8, TILE - 12, 6, PALETTE.rug);
  px(ctx, 8, TILE - 6, TILE - 16, 2, PALETTE.rugAccent);
};

// --- Desk (drawn at the tile occupying the desk; the NPC stands one tile north)
const drawDesk = (ctx: CanvasRenderingContext2D) => {
  px(ctx, 0, 0, TILE, TILE, PALETTE.floorWood1);
  // desk body
  px(ctx, 2, 6, TILE - 4, TILE - 12, PALETTE.desk);
  // desktop highlight
  px(ctx, 2, 6, TILE - 4, 2, PALETTE.deskTop);
  // legs / shadow underside
  px(ctx, 2, TILE - 8, TILE - 4, 2, PALETTE.deskDark);
  // outline
  px(ctx, 2, 6, 1, TILE - 14, PALETTE.outline);
  px(ctx, TILE - 3, 6, 1, TILE - 14, PALETTE.outline);
  px(ctx, 2, 5, TILE - 4, 1, PALETTE.outline);
  // shadow on floor under desk
  px(ctx, 2, TILE - 6, TILE - 4, 2, 0x00000020 & 0xff << 24); // ignored — fillStyle hex only
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(2, TILE - 6, TILE - 4, 2);
};

const drawComputer = (ctx: CanvasRenderingContext2D) => {
  // sits on a desk tile
  drawDesk(ctx);
  // monitor
  px(ctx, 8, 4, 16, 12, PALETTE.computerBody);
  px(ctx, 10, 6, 12, 8, PALETTE.computerScreen);
  // tiny code lines
  px(ctx, 11, 8, 6, 1, 0xffffff & 0xa0e6ff);
  px(ctx, 11, 10, 4, 1, 0xffffff & 0xa0e6ff);
  px(ctx, 11, 12, 8, 1, 0xffffff & 0xa0e6ff);
  // stand
  px(ctx, 14, 16, 4, 2, PALETTE.computerBody);
  px(ctx, 12, 18, 8, 2, PALETTE.computerBody);
};

const drawChair = (ctx: CanvasRenderingContext2D) => {
  px(ctx, 0, 0, TILE, TILE, PALETTE.floorWood1);
  // backrest
  px(ctx, 8, 4, 16, 14, PALETTE.chair);
  px(ctx, 10, 6, 12, 10, PALETTE.chairAccent);
  // seat
  px(ctx, 6, 18, 20, 6, PALETTE.chair);
  // wheels
  px(ctx, 8, 26, 4, 2, PALETTE.chair);
  px(ctx, 20, 26, 4, 2, PALETTE.chair);
  // outline
  px(ctx, 8, 4, 16, 1, PALETTE.outline);
  px(ctx, 6, 18, 20, 1, PALETTE.outline);
};

const drawBookshelf = (ctx: CanvasRenderingContext2D) => {
  px(ctx, 0, 0, TILE, TILE, PALETTE.floorWood1);
  px(ctx, 2, 0, TILE - 4, TILE - 2, PALETTE.bookshelf);
  // shelves
  for (let y = 4; y < TILE - 2; y += 8) {
    px(ctx, 2, y, TILE - 4, 1, PALETTE.outline);
  }
  // books
  const colors = [PALETTE.bookshelfBooks1, PALETTE.bookshelfBooks2, PALETTE.bookshelfBooks3, 0x9b59b6, 0x2ecc71];
  for (let y = 5; y < TILE - 4; y += 8) {
    let x = 4;
    let i = 0;
    while (x < TILE - 4) {
      const w = 2 + ((i + Math.floor(y)) % 3);
      px(ctx, x, y, w, 6, colors[(i + Math.floor(y / 4)) % colors.length]);
      x += w + 1;
      i++;
    }
  }
};

const drawPlant = (ctx: CanvasRenderingContext2D) => {
  px(ctx, 0, 0, TILE, TILE, PALETTE.floorWood1);
  // pot
  px(ctx, 10, 22, 12, 8, PALETTE.plantPot);
  px(ctx, 10, 22, 12, 1, PALETTE.outline);
  // leaves cluster
  px(ctx, 8, 14, 16, 10, PALETTE.plantLeaves);
  px(ctx, 6, 16, 4, 6, PALETTE.plantLeavesDark);
  px(ctx, 22, 16, 4, 6, PALETTE.plantLeavesDark);
  px(ctx, 12, 8, 8, 8, PALETTE.plantLeaves);
  px(ctx, 14, 6, 4, 4, PALETTE.plantLeavesDark);
  // outline
  px(ctx, 8, 14, 1, 10, PALETTE.outline);
  px(ctx, 23, 14, 1, 10, PALETTE.outline);
};

const drawTable = (ctx: CanvasRenderingContext2D) => {
  px(ctx, 0, 0, TILE, TILE, PALETTE.floorWood1);
  px(ctx, 4, 12, TILE - 8, 12, PALETTE.table);
  px(ctx, 4, 12, TILE - 8, 2, PALETTE.deskTop);
  px(ctx, 6, 24, 4, 4, PALETTE.deskDark);
  px(ctx, TILE - 10, 24, 4, 4, PALETTE.deskDark);
  // mug
  px(ctx, 14, 8, 4, 4, 0xffffff & 0xf0f0f0);
  px(ctx, 14, 8, 4, 1, PALETTE.outline);
};

const drawKPI = (ctx: CanvasRenderingContext2D) => {
  drawWoodFloor(ctx, 0);
  // monitor mounted on wall
  px(ctx, 2, 2, TILE - 4, 22, PALETTE.kpiFrame);
  px(ctx, 4, 4, TILE - 8, 18, PALETTE.kpiScreen);
  // chart bars
  px(ctx, 7, 16, 2, 4, PALETTE.kpiAccent);
  px(ctx, 11, 12, 2, 8, PALETTE.kpiAccent);
  px(ctx, 15, 8, 2, 12, PALETTE.kpiAccent);
  px(ctx, 19, 11, 2, 9, PALETTE.kpiAccent);
  px(ctx, 23, 6, 2, 14, PALETTE.kpiAccent);
  // glow
  ctx.fillStyle = "rgba(108,198,255,0.18)";
  ctx.fillRect(0, 0, TILE, TILE);
};

const drawMailbox = (ctx: CanvasRenderingContext2D) => {
  drawWoodFloor(ctx, 1);
  px(ctx, 6, 6, TILE - 12, TILE - 12, PALETTE.mailbox);
  px(ctx, 6, 6, TILE - 12, 2, PALETTE.mailboxAccent);
  // slot
  px(ctx, 10, 14, TILE - 20, 2, PALETTE.shadow);
  // flag
  px(ctx, TILE - 8, 8, 2, 6, PALETTE.mailboxAccent);
};

const drawRug = (ctx: CanvasRenderingContext2D) => {
  px(ctx, 0, 0, TILE, TILE, PALETTE.rug);
  px(ctx, 0, 0, TILE, 2, PALETTE.rugAccent);
  px(ctx, 0, TILE - 2, TILE, 2, PALETTE.rugAccent);
  px(ctx, 0, 0, 2, TILE, PALETTE.rugAccent);
  px(ctx, TILE - 2, 0, 2, TILE, PALETTE.rugAccent);
  px(ctx, 6, 6, TILE - 12, TILE - 12, PALETTE.rugAccent);
  px(ctx, 8, 8, TILE - 16, TILE - 16, PALETTE.rug);
};

const drawLogo = (ctx: CanvasRenderingContext2D) => {
  drawWoodFloor(ctx, 0);
  px(ctx, 4, 8, TILE - 8, TILE - 16, PALETTE.logoBg);
  // "T" mark
  px(ctx, 10, 12, 12, 2, PALETTE.logoText);
  px(ctx, 15, 12, 2, 10, PALETTE.logoText);
};

const drawSign = (ctx: CanvasRenderingContext2D) => {
  drawWoodFloor(ctx, 1);
  px(ctx, 4, 8, TILE - 8, TILE - 16, PALETTE.signBg);
  px(ctx, 4, 8, TILE - 8, 1, PALETTE.outline);
  px(ctx, 4, TILE - 8, TILE - 8, 1, PALETTE.outline);
  px(ctx, 4, 8, 1, TILE - 16, PALETTE.outline);
  px(ctx, TILE - 5, 8, 1, TILE - 16, PALETTE.outline);
  // glyph lines representing text
  px(ctx, 8, 14, TILE - 16, 1, PALETTE.signText);
  px(ctx, 8, 18, TILE - 18, 1, PALETTE.signText);
};

// --- Character sprite (player + NPCs) -----------------------------------------
// We pre-bake 4 directional 16×24-ish sprites onto a single 64×64 sheet placed at
// (0,0)-(31,31), (32,0)-(63,31), (0,32)-(31,63), (32,32)-(63,63). Body color is
// dynamic (so each NPC gets a unique tinted version). We bake one per agent.

export interface CharColors {
  body: number;
  hair: number;
  skin: number;
}

const drawChar = (
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  facing: "down" | "up" | "left" | "right",
  colors: CharColors,
) => {
  // base shadow
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(ox + 8, oy + 28, 16, 3);

  // head (12×10, centered)
  px(ctx, ox + 10, oy + 4, 12, 10, colors.skin);
  // hair (depends on facing)
  if (facing === "up") {
    px(ctx, ox + 10, oy + 4, 12, 6, colors.hair);
  } else if (facing === "down") {
    px(ctx, ox + 10, oy + 4, 12, 4, colors.hair);
    px(ctx, ox + 10, oy + 8, 1, 1, colors.hair);
    px(ctx, ox + 21, oy + 8, 1, 1, colors.hair);
  } else if (facing === "left") {
    px(ctx, ox + 10, oy + 4, 8, 6, colors.hair);
  } else {
    px(ctx, ox + 14, oy + 4, 8, 6, colors.hair);
  }
  // eyes
  if (facing !== "up") {
    if (facing === "left") {
      px(ctx, ox + 12, oy + 10, 1, 2, PALETTE.outline);
    } else if (facing === "right") {
      px(ctx, ox + 19, oy + 10, 1, 2, PALETTE.outline);
    } else {
      px(ctx, ox + 13, oy + 10, 1, 2, PALETTE.outline);
      px(ctx, ox + 18, oy + 10, 1, 2, PALETTE.outline);
    }
  }
  // body (10×10)
  px(ctx, ox + 11, oy + 14, 10, 10, colors.body);
  // arms
  px(ctx, ox + 9, oy + 15, 2, 8, colors.body);
  px(ctx, ox + 21, oy + 15, 2, 8, colors.body);
  // legs
  px(ctx, ox + 12, oy + 24, 3, 4, PALETTE.outline);
  px(ctx, ox + 17, oy + 24, 3, 4, PALETTE.outline);
  // outline
  px(ctx, ox + 10, oy + 4, 12, 1, PALETTE.outline);
  px(ctx, ox + 10, oy + 13, 12, 1, PALETTE.outline);
  px(ctx, ox + 10, oy + 4, 1, 10, PALETTE.outline);
  px(ctx, ox + 21, oy + 4, 1, 10, PALETTE.outline);
};

export const makeCharacterTexture = (
  scene: Phaser.Scene,
  key: string,
  colors: CharColors,
) => {
  if (scene.textures.exists(key)) return;
  const canvas = scene.textures.createCanvas(key, 128, 32)!;
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;
  // 4 frames horizontally: down, left, right, up. Each 32×32.
  drawChar(ctx, 0, 0, "down", colors);
  drawChar(ctx, 32, 0, "left", colors);
  drawChar(ctx, 64, 0, "right", colors);
  drawChar(ctx, 96, 0, "up", colors);
  canvas.refresh();
};

// --- Bake all tiles -----------------------------------------------------------
export const bakeAllTextures = (scene: Phaser.Scene) => {
  makeTile(scene, "floor_wood_0", (c) => drawWoodFloor(c, 0));
  makeTile(scene, "floor_wood_1", (c) => drawWoodFloor(c, 1));
  makeTile(scene, "floor_wood_2", (c) => drawWoodFloor(c, 2));
  makeTile(scene, "carpet_warm", (c) => drawCarpet(c, PALETTE.carpetWarm, PALETTE.carpetWarmDark));
  makeTile(scene, "carpet_exec", (c) => drawCarpet(c, PALETTE.carpetExec, PALETTE.carpetExecDark));
  makeTile(scene, "wall", drawWall);
  makeTile(scene, "window", drawWindow);
  makeTile(scene, "door", drawDoor);
  makeTile(scene, "desk", drawDesk);
  makeTile(scene, "computer", drawComputer);
  makeTile(scene, "chair", drawChair);
  makeTile(scene, "bookshelf", drawBookshelf);
  makeTile(scene, "plant", drawPlant);
  makeTile(scene, "table", drawTable);
  makeTile(scene, "kpi", drawKPI);
  makeTile(scene, "mailbox", drawMailbox);
  makeTile(scene, "rug", drawRug);
  makeTile(scene, "logo", drawLogo);
  makeTile(scene, "sign", drawSign);
};
