# Instructions for AI agents

This repository holds HUDs for GripForge. A HUD is **always a React component in a ZIP**, never an image.

## Where things are

- `huds/<name>/`: one HUD, self-contained. This folder, zipped, is what the user imports. Start a new one from `huds/empty/`.
- `scripts/`: development page, check and ZIP. Never imported by a HUD, never in a ZIP.

## Rules of a HUD

1. `passport.json` declares everything the component reads: settings in `props`, live values in `values`, messages to the
   game in `triggers`. Each field has a `type` and a `default`. `export` is the name exported by `index.tsx`.
2. The component receives `config`, `values`, `t`, `lang` and `trigger`. It keeps no game state and no game rule.
3. No visible text in the code: `t('key')`, with the key in every file of `i18n/`. `[singular, plural]` with `{count}`.
4. Sizes are `calc(N * var(--gf-px))`, N in pixels of a 1920 x 1080 screen. Never `px`, `rem`, `vw` or `vh`.
5. Theme colors: `--gf-text`, `--gf-muted`, `--gf-panel`, `--gf-border`, `--gf-line`, `--gf-accent`, `--gf-accent-text`,
   font `--gf-font`. Any other color is a setting.
6. Each notable element has a stable `data-gf-id`. Do not rename them from one version to the next.
   Optional: in `i18n/<lang>.json`, the reserved key `studio` (`elements`, `scenarios`, `settings`) gives them a readable title. The HUD never reads it.
7. Imports: relative files, and only the packages listed in `ALLOWED` of `scripts/check.mjs`.
8. No network, storage, `eval`, or access to the page around. Images, fonts and sounds live in the folder.
9. `preview.json` has at least one scenario that shows the HUD alive.

## Before you finish

Run `npm run check` and `npm test`, look at the HUD with `npm run dev -- <name>` on both screens (computer, phone), then
`npm run zip`. Raise `version` in `passport.json` when an imported HUD changes.
