# Instructions for AI agents

This repository holds HUDs for GripForge. A HUD is **always a React component in a ZIP**, never an image.

## Where things are

- `huds/<name>/`: one HUD, self-contained. This folder, zipped, is what the user imports. Start a new one from `huds/empty/`.
- `styleguide/`: the GripForge components (generated, never edited). `index.d.ts` lists them with their props.
- `scripts/`: development page, check and ZIP. Never imported by a HUD, never in a ZIP.

## Rules of a HUD

0. **Styleguide or free style.** Read `kits.hud.design` in `passport.json`. `free`: neither the styleguide nor the theme variables (`--gf-…`), except `--gf-px` for the sizes (rule 4). `styleguide` (or absent): use a component of `@gripforgeai/styleguide` whenever one fits (`GFMeter`, `GFButton`, `GFCard`, `GFList`, `GFKbd`, `GFCooldownButton`…), declared in `kits.hud.uses` as in the two HUDs of this repository. Write your own only for what none of them draws. Colors: `--gf-sg-accent`, `--gf-sg-danger`…; size: `--gf-sg-scale`. An unknown name fails the build.
1. `passport.json` declares everything the component reads: settings in `props`, live values in `values`, messages to the
   game in `triggers`. Each field has a `type` and a `default`. `export` is the name exported by `index.tsx`.
2. The component receives `config`, `values`, `t`, `lang` and `trigger`. It keeps no game state and no game rule.
3. No visible text in the code: `t('key')`, with the key in every file of `i18n/`. `[singular, plural]` with `{count}`.
4. Sizes are `calc(N * var(--gf-px))`, N in pixels of a 1920 x 1080 screen. Never `px`, `rem`, `vw` or `vh`.
5. With the styleguide, theme colors: `--gf-text`, `--gf-muted`, `--gf-panel`, `--gf-border`, `--gf-line`, `--gf-accent`, `--gf-accent-text`,
   font `--gf-font`. Any other color is a setting.
6. Each notable element has a stable `data-gf-id`, on an element of yours: the styleguide components do not take it. Do not rename them from one version to the next.
   Optional: in `i18n/<lang>.json`, the reserved key `studio` (`elements`, `scenarios`, `settings`) gives them a readable title. The HUD never reads it.
7. Imports: relative files, and only the packages listed in `ALLOWED` of `scripts/check.mjs`.
8. No network, storage, `eval`, or access to the page around. Images, fonts and sounds live in the folder.
9. `preview.json` has at least one scenario that shows the HUD alive.
- **Another HUD**: any published HUD; declare it in `kits.hud.uses` as `"<short name>": { "asset": "<UUID of its asset>", "version": "^1" }`, import it by that short name, never copy its code (the build bundles it from `hud_modules/`; never write that folder). Never invent a UUID: ask for it.
- **Names shown by the studio**: fill `studio` (`elements`, `scenarios`, `settings`, optional `help`) in each `i18n` file.

## Before you finish

Run `npm run check` and `npm test`, look at the HUD with `npm run dev -- <name>` on both screens (computer, phone), then
`npm run zip`. Raise `version` in `passport.json` when an imported HUD changes.
