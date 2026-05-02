# Asset Credits — Twirl HQ v1

## Visuals (in this repo)
All pixel-art tiles, decor, and character sprites in v1 are **original work**,
generated procedurally at runtime in `client/src/game/textures.ts`. No third-
party tileset PNGs are bundled.

Color palette and proportions are inspired by the warm "modern startup loft"
look popularised by titles such as Stardew Valley (ConcernedApe, 2016) — but
**no pixel data from Stardew Valley or any other commercial game is used**.

## Fonts
- **Press Start 2P** — © Cody "CodeMan38" Boisclair, SIL Open Font License (OFL).
  https://fonts.google.com/specimen/Press+Start+2P
- **VT323** — © Peter Hull, SIL Open Font License (OFL).
  https://fonts.google.com/specimen/VT323
- **Inter** — © Rasmus Andersson, SIL Open Font License (OFL).
  https://fonts.google.com/specimen/Inter

## Libraries
- **Phaser 3** — © Photon Storm Ltd., MIT License. https://phaser.io/
- **nipplejs** — © Yoann Moinet, MIT License. https://github.com/yoannmoinet/nipplejs
- **React 19**, **Vite 7**, **Tailwind 4** — MIT.

## Tilesets considered for future iterations (not bundled)
The Twirl HQ v2 may swap procedural tiles for a curated tileset. The following
are suitable, free, and clearly licensed:

- **Kenney — Roguelike / Modern City** — CC0 (public domain).
  https://kenney.nl/assets/roguelike-modern-city
- **Kenney — Tiny Town / Tiny Dungeon** — CC0.
  https://kenney.nl/assets/tiny-town
- **Limezu — Modern Office (free version)** — Personal/commercial use with
  credit (see itch.io page for full terms).
  https://limezu.itch.io/moderneraofficerevamped
- **Pita's RPG asset pack** — CC-BY-4.0.
  https://pita.itch.io/rpg-overworld-tileset
- **OpenGameArt — "Free top-down RPG tileset" by Buch** — CC0.
  https://opengameart.org/content/lpc-tile-atlas

If a future contributor adds any of the above:
1. Drop the source files into `webdev-static-assets/` and reference via the
   Manus storage URL (per the project's static-asset rules).
2. Add the attribution line here.
3. Update `textures.ts` to load the tileset image and emit tile keys instead
   of the procedural draw routines.

## Audio
None in v1. Future SFX/music candidates: **Kenney Audio Bundle** (CC0) and
**FreePD** (public domain).

## Twirl charter content
Copyright Twirl. The 1-2 line mission summaries embedded in
`client/src/game/agents.ts` are derived directly from each officer's
`charter.md`. Full charter text is **not** included in this repository.
