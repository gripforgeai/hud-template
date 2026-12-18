# GripForge HUD template

A HUD is what is drawn over a game: health bar, dialogue, minimap, menu. On [GripForge](https://gripforge.ai), a HUD is
**always a React component in a ZIP**. This repository gives you two of them, ready to import:

| Folder | What it is |
| --- | --- |
| `huds/empty` | the smallest HUD: start from here |
| `huds/health-bar` | a commented example: settings, live values, a button, two languages |

> Import your HUD on GripForge (category HUD). A HUD can use other published HUDs: see [Use another HUD](#use-another-hud).

[Version française](#en-français)

## Without installing anything

Download a ZIP, change the files, zip the folder again, import it on GripForge (category HUD). GripForge checks it and
builds it for you. The commands below only make writing more comfortable.

## With this repository

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev                 # shows huds/health-bar, rebuilt at each save
npm run dev -- empty        # shows another one
npm run check               # the same rules as the import
npm test
npm run zip                 # makes dist/empty.zip and dist/health-bar.zip
```

To make your own HUD, copy `huds/empty` to `huds/my-hud`, then change `id` in its `passport.json`.

## What a HUD contains

| File | Role |
| --- | --- |
| `passport.json` | identity, and everything the HUD expects from the game (required) |
| `index.tsx` | the component (required) |
| `style.css` | its styles |
| `i18n/en.json`, `i18n/fr.json` | its texts, one file per language |
| `studio` key of these files | clear names for the GripForge studio (optional): `{ "elements": { "<data-gf-id>": "Title" }, "scenarios": { "<name>": "Title" }, "settings": { "<prop, value or CSS variable>": "Title" } }` |
| `preview.json` | example values, played on its page and in its thumbnail |
| `thumbnail.webp` | your own thumbnail (optional) |
| `LICENSE` | the license of your HUD |

## How it is connected to the game

```tsx
export function HealthBar({ config, values, t, lang, trigger }) { … }
```

- `config`: the settings, chosen once by the maker of the game (`props` of the passport).
- `values`: the values of the game, live (`values` of the passport).
- `t('key')`: a translated text. `["{count} potion", "{count} potions"]` gives the singular and the plural.
- `trigger('name')`: tells the game that something happened (`triggers` of the passport).

**Ready-made parts** come from the GripForge styleguide, which the game and the site provide: bars, buttons, cards, lists,
keys, windows… They are optional. Use them when you want your HUD to follow the theme of the game:

```tsx
import { GFMeter } from '@gripforgeai/styleguide'
```

declared in `kits.hud` of `passport.json` (this UUID is the same for everyone):

```json
"uses": { "@gripforgeai/styleguide": { "asset": "00000000-0000-4000-8000-0000000c0003", "version": "^2" } }
```

To draw everything yourself, write `"design": "free"` in `kits.hud` (`"styleguide"` otherwise): no styleguide, no theme,
your own look. The sizes still use `--gf-px`.

The whole list, with the settings of each, is in [`styleguide/index.d.ts`](styleguide/index.d.ts).

**Sizes** are written `calc(N * var(--gf-px))`, where N is in pixels of a 1920 x 1080 screen. The HUD then keeps its
proportions on every screen.

## Use another HUD

A HUD can import the components of any other published HUD (or one of your workspace). Declare it in `uses`, by
the UUID of its asset, with a short name of your choice. The simplest way: add it in the HUD studio of GripForge, which writes
the UUID for you:

```json
"uses": { "bars": { "asset": "UUID", "version": "^1" } }
```

```tsx
import { Gauge } from 'bars'
```

Never copy it into your ZIP: only its UUID travels. When GripForge builds your HUD, it puts the exact version of each HUD
you use in a `hud_modules/` folder (like `node_modules`) and bundles it into your HUD: the game needs nothing else. An import
not declared in `uses` fails the build. The version stays fixed until you click « Update » on the site. The studio of the
site writes all this for you. `npm run check` and `npm run dev` of this repository do not know your other HUDs: check such a HUD on the site.

## What is refused

- a ZIP without `passport.json` or `index.tsx`, or with pictures only;
- a package that is not in this list: `clsx`, `d3-ease`, `d3-scale`, `d3-shape`, `lucide-react`, `motion`,
  `react-colorful`, `zustand` (React 19 and `@gripforgeai/styleguide` are provided);
- a styleguide component that does not exist;
- network, browser storage, `eval`, access to the page around the HUD, remote images or fonts;
- more than 20 MB zipped, 400 files, 10 MB per file or 50 MB unzipped.

A HUD runs on other people's computers: on the site it plays in a closed frame, and no install script is ever run.

---

## En français

Un HUD est ce qui s'affiche par-dessus un jeu : barre de vie, dialogue, mini-carte, menu. Sur
[GripForge](https://gripforge.ai), un HUD est **toujours un composant React dans un ZIP**. Ce dépôt en donne deux, prêts à
importer : `huds/empty` (le plus petit possible, pour commencer) et `huds/health-bar` (un exemple commenté).

> Importez votre HUD sur GripForge (catégorie HUD). Un HUD peut utiliser d'autres HUD publiés : voir « Utiliser un autre HUD ».

**Sans rien installer** : téléchargez un ZIP, changez les fichiers, recompressez le dossier, importez-le sur GripForge
(catégorie HUD). GripForge le contrôle et le construit pour vous.

**Avec ce dépôt** (Node.js 22 ou plus récent) :

```bash
npm install
npm run dev                 # montre huds/health-bar, reconstruit à chaque enregistrement
npm run dev -- empty        # en montre un autre
npm run check               # les mêmes règles que l'import
npm test
npm run zip                 # fabrique dist/empty.zip et dist/health-bar.zip
```

Pour créer le vôtre, copiez `huds/empty` vers `huds/mon-hud`, puis changez `id` dans son `passport.json`.

**Le branchement au jeu** : `config` (les réglages), `values` (les valeurs du jeu, en direct), `t('clé')` (un texte
traduit), `trigger('nom')` (prévenir le jeu). Tout est déclaré dans `passport.json`.

**Des éléments tout prêts** viennent du styleguide GripForge, fourni par le jeu et le site : barres, boutons, cartes, listes,
touches, fenêtres… Ils sont facultatifs : avec eux, votre HUD suit le thème du jeu. Pour tout dessiner vous-même,
écrivez `"design": "free"` dans `kits.hud` (`"styleguide"` sinon) ; seules les tailles gardent `--gf-px`. Avec eux : `import { GFMeter } from
'@gripforgeai/styleguide'`, déclaré dans `uses` de `kits.hud`, comme dans les exemples. La
liste complète est dans [`styleguide/index.d.ts`](styleguide/index.d.ts).

**Les tailles** s'écrivent `calc(N * var(--gf-px))`, N en pixels d'un écran 1920 x 1080 : le HUD garde ses proportions sur
tous les écrans.

**Ce qui est refusé** : un ZIP sans `passport.json` ni `index.tsx`, des images seules, un paquet hors de la liste
ci-dessus, le réseau, la mémoire du navigateur, `eval`, les fichiers distants.

**Utiliser un autre HUD.** Tout HUD publié (ou de votre workspace) s'utilise : ajoutez-le dans `uses` par
l'UUID de son asset, avec un nom court : `"bars": { "asset": "UUID", "version": "^1" }`, puis `import { Gauge } from 'bars'`.
Il n'est jamais recopié dans votre ZIP : à la construction, GripForge pose sa version exacte dans `hud_modules/` (comme
`node_modules`) et l'intègre à votre HUD ; le jeu n'a besoin de rien d'autre. Un import non déclaré dans `uses` fait échouer
la construction ; la version reste figée jusqu'à « Mettre à jour » sur le site. Ce dépôt ne
connaît pas vos autres HUD : vérifiez sur le site.

## License

[MIT](LICENSE). Change it for your own HUDs if you wish. / Changez-la pour vos propres HUD si vous le souhaitez.
