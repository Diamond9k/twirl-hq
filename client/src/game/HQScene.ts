// Twirl HQ — Main Phaser 3 scene.
// Top-down 2D office. Renders the procedural map, places NPCs, handles
// CEO movement (WASD/arrows + virtual joystick), and emits "interact" events
// to the React layer when the player presses Space/Enter near an NPC, KPI
// board, or mailbox.

import Phaser from "phaser";
import { AGENTS, type AgentDef, type AgentSlug } from "./agents";
import {
  ANCHOR_TO_SLUG,
  COLLIDERS,
  CEO_SPAWN,
  KPI_BOARDS,
  MAILBOXES,
  MAP_COLS,
  MAP_ROWS,
  ROOM_LABELS,
  TILE,
  WORLD_H,
  WORLD_W,
  tileAt,
} from "./map";
import { bakeAllTextures, makeCharacterTexture, PALETTE } from "./textures";

export type InteractTarget =
  | { kind: "agent"; slug: AgentSlug }
  | { kind: "kpi" }
  | { kind: "mailbox" };

export interface HQSceneEvents {
  onInteract: (target: InteractTarget) => void;
  onProximity: (label: string | null) => void;
}

interface NPC {
  agent: AgentDef;
  sprite: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  numberBadge: Phaser.GameObjects.Text;
  col: number;
  row: number;
}

const SPEED = 180;

export class HQScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<"W" | "A" | "S" | "D" | "SPACE" | "ENTER", Phaser.Input.Keyboard.Key>;
  private player!: Phaser.GameObjects.Sprite;
  private playerBody!: Phaser.Physics.Arcade.Body;
  private collisionGroup!: Phaser.Physics.Arcade.StaticGroup;
  private interactPrompt!: Phaser.GameObjects.Container;
  private npcs: NPC[] = [];
  private kpiHotspots: Array<{ x: number; y: number }> = [];
  private mailHotspots: Array<{ x: number; y: number }> = [];
  private currentTarget: InteractTarget | null = null;
  private joystickInput = { x: 0, y: 0 };
  private events_: HQSceneEvents;
  private lastFacing: "down" | "left" | "right" | "up" = "down";
  private walkAnimT = 0;

  constructor(events: HQSceneEvents) {
    super({ key: "HQScene" });
    this.events_ = events;
  }

  setJoystickVector(x: number, y: number) {
    this.joystickInput.x = x;
    this.joystickInput.y = y;
  }

  triggerInteract() {
    if (this.currentTarget) this.events_.onInteract(this.currentTarget);
  }

  preload() {
    // Bake all procedural pixel art into the texture cache up-front.
    bakeAllTextures(this);
    // Player sprite (CEO)
    makeCharacterTexture(this, "char_ceo", {
      body: PALETTE.ceoBody,
      hair: PALETTE.ceoHair,
      skin: PALETTE.ceoSkin,
    });
    // NPC sprites (one per agent, tinted)
    for (const a of AGENTS) {
      makeCharacterTexture(this, `char_${a.slug}`, {
        body: a.bodyColor,
        hair: a.hairColor,
        skin: 0xf2c1a0,
      });
    }
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBackgroundColor("#1d1b18");
    this.cameras.main.roundPixels = true;

    this.collisionGroup = this.physics.add.staticGroup();

    // First pass: render floors / carpets / walls / decor as static images.
    this.renderMap();

    // Room labels
    this.renderRoomLabels();

    // Hotspots
    for (const k of KPI_BOARDS) {
      this.kpiHotspots.push({ x: k.col * TILE + TILE / 2, y: k.row * TILE + TILE / 2 });
    }
    for (const m of MAILBOXES) {
      this.mailHotspots.push({ x: m.col * TILE + TILE / 2, y: m.row * TILE + TILE / 2 });
    }

    // NPCs
    this.spawnNPCs();

    // Player
    this.spawnPlayer();

    // Interact prompt
    this.interactPrompt = this.add.container(0, 0).setDepth(1000).setVisible(false);
    const bg = this.add.rectangle(0, 0, 140, 22, 0x1a120a, 0.9).setStrokeStyle(2, 0xf2c14e);
    const txt = this.add
      .text(0, 0, "Press SPACE to talk", {
        fontFamily: "VT323, monospace",
        fontSize: "16px",
        color: "#f2c14e",
      })
      .setOrigin(0.5);
    this.interactPrompt.add([bg, txt]);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
      ENTER: Phaser.Input.Keyboard.KeyCodes.ENTER,
    }) as typeof this.wasd;

    this.wasd.SPACE.on("down", () => this.triggerInteract());
    this.wasd.ENTER.on("down", () => this.triggerInteract());

    // Pointer tap-to-interact: clicking an NPC triggers their dialog.
    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => {
      const wp = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      // 1) Near an NPC
      for (const npc of this.npcs) {
        if (Phaser.Math.Distance.Between(npc.sprite.x, npc.sprite.y, wp.x, wp.y) < 32) {
          this.events_.onInteract({ kind: "agent", slug: npc.agent.slug });
          return;
        }
      }
      // 2) KPI board
      for (const k of this.kpiHotspots) {
        if (Phaser.Math.Distance.Between(k.x, k.y, wp.x, wp.y) < 32) {
          this.events_.onInteract({ kind: "kpi" });
          return;
        }
      }
      // 3) Mailbox
      for (const m of this.mailHotspots) {
        if (Phaser.Math.Distance.Between(m.x, m.y, wp.x, wp.y) < 32) {
          this.events_.onInteract({ kind: "mailbox" });
          return;
        }
      }
    });

    // Camera follow with deadzone
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(1.25);
    this.cameras.main.setDeadzone(80, 60);
  }

  private renderMap() {
    // Floor first
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const ch = tileAt(c, r);
        const wx = c * TILE;
        const wy = r * TILE;

        // Decide floor texture under everything (so walls/decor draw on top via depth).
        let floorKey: string | null = null;
        // Wall / window / door rendering also handles its own background, but for everything
        // else we paint a floor first.
        if (ch === "#" || ch === "W") {
          this.add.image(wx, wy, "wall").setOrigin(0, 0).setDepth(2);
          if (ch === "W") this.add.image(wx, wy, "window").setOrigin(0, 0).setDepth(3);
          this.addCollisionTile(wx, wy);
          continue;
        }
        if (ch === "D") {
          this.add.image(wx, wy, "door").setOrigin(0, 0).setDepth(1);
          continue;
        }
        // Pick floor by surroundings: any of '.' '~' ',' or other floor variants
        if (ch === "~") floorKey = "carpet_exec";
        else if (ch === ",") floorKey = "carpet_warm";
        else floorKey = ((c + r) % 3 === 0) ? "floor_wood_2" : ((c % 2) ? "floor_wood_0" : "floor_wood_1");
        this.add.image(wx, wy, floorKey).setOrigin(0, 0).setDepth(0);

        // Decor on top
        switch (ch) {
          case "L":
            this.add.image(wx, wy, "logo").setOrigin(0, 0).setDepth(1);
            break;
          case "$":
            this.add.image(wx, wy, "sign").setOrigin(0, 0).setDepth(1);
            break;
          case "r":
            this.add.image(wx, wy, "rug").setOrigin(0, 0).setDepth(0.5);
            break;
          case "X":
            // CEO spawn marker — subtle glow
            this.add.image(wx, wy, "rug").setOrigin(0, 0).setDepth(0.5).setTint(0xf2c14e).setAlpha(0.35);
            break;
          case "d":
            this.add.image(wx, wy, "desk").setOrigin(0, 0).setDepth(4);
            this.addCollisionTile(wx, wy, 4, 8, TILE - 8, TILE - 16);
            break;
          case "c":
            this.add.image(wx, wy, "computer").setOrigin(0, 0).setDepth(4);
            this.addCollisionTile(wx, wy, 4, 8, TILE - 8, TILE - 16);
            break;
          case "s":
            this.add.image(wx, wy, "chair").setOrigin(0, 0).setDepth(4);
            // chairs are technically passable in many games, but keep collide so
            // NPCs feel "anchored" behind their desk.
            this.addCollisionTile(wx, wy, 6, 6, TILE - 12, TILE - 12);
            break;
          case "b":
            this.add.image(wx, wy, "bookshelf").setOrigin(0, 0).setDepth(4);
            this.addCollisionTile(wx, wy, 2, 0, TILE - 4, TILE - 2);
            break;
          case "P":
            this.add.image(wx, wy, "plant").setOrigin(0, 0).setDepth(4);
            this.addCollisionTile(wx, wy, 8, 6, TILE - 16, TILE - 8);
            break;
          case "t":
            this.add.image(wx, wy, "table").setOrigin(0, 0).setDepth(4);
            this.addCollisionTile(wx, wy, 4, 12, TILE - 8, 16);
            break;
          case "k":
            this.add.image(wx, wy, "kpi").setOrigin(0, 0).setDepth(4);
            this.addCollisionTile(wx, wy, 2, 2, TILE - 4, 22);
            break;
          case "m":
            this.add.image(wx, wy, "mailbox").setOrigin(0, 0).setDepth(4);
            this.addCollisionTile(wx, wy, 6, 6, TILE - 12, TILE - 12);
            break;
        }
      }
    }
  }

  private addCollisionTile(
    wx: number,
    wy: number,
    px = 0,
    py = 0,
    pw = TILE,
    ph = TILE,
  ) {
    const rect = this.add.rectangle(wx + px + pw / 2, wy + py + ph / 2, pw, ph, 0xff0000, 0);
    this.physics.add.existing(rect, true);
    this.collisionGroup.add(rect);
  }

  private renderRoomLabels() {
    for (const lbl of ROOM_LABELS) {
      this.add
        .text(lbl.x * TILE, lbl.y * TILE, lbl.text, {
          fontFamily: "Press Start 2P, monospace",
          fontSize: "10px",
          color: "#6a4a2a",
        })
        .setOrigin(0.5, 0.5)
        .setAlpha(0.55)
        .setDepth(1);
    }
  }

  private spawnNPCs() {
    for (const agent of AGENTS) {
      // Find anchor in grid
      let placed = false;
      for (let r = 0; r < MAP_ROWS && !placed; r++) {
        for (let c = 0; c < MAP_COLS && !placed; c++) {
          const ch = tileAt(c, r);
          if (ANCHOR_TO_SLUG[ch] === agent.slug) {
            const wx = c * TILE + TILE / 2;
            const wy = r * TILE + TILE / 2;
            const sprite = this.add
              .sprite(wx, wy, `char_${agent.slug}`, 0)
              .setOrigin(0.5, 0.7)
              .setDepth(50);
            sprite.setCrop(0, 0, 32, 32);
            sprite.setSize(32, 32);
            // Phaser canvas textures are sheets; show only "down" frame (frame 0).
            // We rely on sprite.setCrop for static frame display.

            const label = this.add
              .text(wx, wy - 28, `${agent.name} • ${agent.shortTitle}`, {
                fontFamily: "VT323, monospace",
                fontSize: "14px",
                color: "#f4ecd8",
                backgroundColor: "#1a120abb",
                padding: { x: 4, y: 2 },
              })
              .setOrigin(0.5, 1)
              .setDepth(60);

            const numberBadge = this.add
              .text(wx + 14, wy - 32, `#${agent.number}`, {
                fontFamily: "Press Start 2P, monospace",
                fontSize: "8px",
                color: "#1a120a",
                backgroundColor: "#f2c14e",
                padding: { x: 2, y: 2 },
              })
              .setOrigin(0.5, 1)
              .setDepth(61);

            // Add collision so the player can't walk through the NPC
            this.addCollisionTile(c * TILE, r * TILE, 8, 12, 16, 16);

            this.npcs.push({ agent, sprite, label, numberBadge, col: c, row: r });
            placed = true;
          }
        }
      }
      if (!placed) {
        // eslint-disable-next-line no-console
        console.warn(`[HQ] no anchor placed for ${agent.slug}`);
      }
    }
  }

  private spawnPlayer() {
    const wx = CEO_SPAWN.col * TILE + TILE / 2;
    const wy = CEO_SPAWN.row * TILE + TILE / 2;
    this.player = this.add.sprite(wx, wy, "char_ceo", 0).setOrigin(0.5, 0.7).setDepth(55);
    this.player.setCrop(0, 0, 32, 32);
    this.physics.add.existing(this.player);
    this.playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    this.playerBody.setSize(16, 14);
    this.playerBody.setOffset(8, 16);
    this.playerBody.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.collisionGroup);

    // CEO label
    this.add
      .text(wx, wy - 28, "You (CEO)", {
        fontFamily: "VT323, monospace",
        fontSize: "14px",
        color: "#f2c14e",
        backgroundColor: "#1a120abb",
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(60)
      .setName("playerLabel");
  }

  update(_time: number, delta: number) {
    if (!this.player) return;

    // --- input vector
    let vx = 0;
    let vy = 0;
    if (this.cursors.left?.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right?.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up?.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down?.isDown || this.wasd.S.isDown) vy += 1;
    // joystick (mobile)
    if (Math.abs(this.joystickInput.x) > 0.1) vx += this.joystickInput.x;
    if (Math.abs(this.joystickInput.y) > 0.1) vy += this.joystickInput.y;

    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }

    this.playerBody.setVelocity(vx * SPEED, vy * SPEED);

    // facing
    if (Math.abs(vx) > Math.abs(vy)) {
      if (vx < -0.1) this.lastFacing = "left";
      else if (vx > 0.1) this.lastFacing = "right";
    } else {
      if (vy < -0.1) this.lastFacing = "up";
      else if (vy > 0.1) this.lastFacing = "down";
    }
    const frameOffset =
      this.lastFacing === "down" ? 0 :
      this.lastFacing === "left" ? 1 :
      this.lastFacing === "right" ? 2 : 3;
    this.player.setCrop(frameOffset * 32, 0, 32, 32);

    // bobbing animation while moving
    if (len > 0.1) {
      this.walkAnimT += delta;
      this.player.y += Math.sin(this.walkAnimT / 90) * 0.4;
    }

    // Keep label following player
    const lbl = this.children.getByName("playerLabel") as Phaser.GameObjects.Text | null;
    if (lbl) {
      lbl.x = this.player.x;
      lbl.y = this.player.y - 28;
    }

    // Proximity check: nearest agent within 56px → show prompt
    let nearest: { dist: number; target: InteractTarget; px: number; py: number; lbl: string } | null = null;
    for (const npc of this.npcs) {
      const d = Phaser.Math.Distance.Between(npc.sprite.x, npc.sprite.y, this.player.x, this.player.y);
      if (d < 56 && (!nearest || d < nearest.dist)) {
        nearest = {
          dist: d,
          target: { kind: "agent", slug: npc.agent.slug },
          px: npc.sprite.x,
          py: npc.sprite.y - 50,
          lbl: `Talk to ${npc.agent.name}`,
        };
      }
    }
    for (const k of this.kpiHotspots) {
      const d = Phaser.Math.Distance.Between(k.x, k.y, this.player.x, this.player.y);
      if (d < 56 && (!nearest || d < nearest.dist)) {
        nearest = { dist: d, target: { kind: "kpi" }, px: k.x, py: k.y - 30, lbl: "View KPI Board" };
      }
    }
    for (const m of this.mailHotspots) {
      const d = Phaser.Math.Distance.Between(m.x, m.y, this.player.x, this.player.y);
      if (d < 56 && (!nearest || d < nearest.dist)) {
        nearest = { dist: d, target: { kind: "mailbox" }, px: m.x, py: m.y - 30, lbl: "Open Inbox" };
      }
    }

    if (nearest) {
      this.currentTarget = nearest.target;
      this.interactPrompt.setVisible(true);
      this.interactPrompt.x = nearest.px;
      this.interactPrompt.y = nearest.py;
      const txt = this.interactPrompt.getAt(1) as Phaser.GameObjects.Text;
      txt.setText(nearest.lbl);
      this.events_.onProximity(nearest.lbl);
    } else {
      this.currentTarget = null;
      this.interactPrompt.setVisible(false);
      this.events_.onProximity(null);
    }
  }
}
