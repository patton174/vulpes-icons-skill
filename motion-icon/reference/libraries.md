# Prototype libraries

Every motion icon starts from one icon of these line-icon libraries. All are drawn on a 24 × 24 grid with round caps
and joins, as strokes (not filled shapes), so they can be split into parts and drawn on stroke by stroke.

| library | `<library>:` | icons | default stroke | licence | in vulpes-icons, exported as |
|---|---|---|---|---|---|
| [Lucide](https://lucide.dev) | `lucide` | ~2,200 | 2 | ISC | `ArrowUp` (root export, like `lucide-react`) and `/lucide` |
| [Tabler Icons](https://tabler.io/icons) (outline) | `tabler` | ~5,000 | 2 | MIT | `IconArrowUp` from `/tabler` (like `@tabler/icons-react`; `stroke` = width) |
| [Heroicons](https://heroicons.com) (24 outline) | `heroicons` | ~320 | 1.5 | MIT | `ArrowUpIcon` from `/heroicons` (like `@heroicons/react/24/outline`) |
| [Iconoir](https://iconoir.com) (regular) | `iconoir` | ~1,600 | 1.5 | MIT | `ArrowUp` from `/iconoir` (like `iconoir-react`) |
| [Feather](https://feathericons.com) | `feather` | ~290 | 2 | MIT | `ArrowUp` from `/feather` (like `react-feather`) |

- `fetch.mjs` and `new.mjs` take the library's own published file from npm (`lucide-static`, `@tabler/icons`,
  `heroicons`, `iconoir`, `feather-icons`, through jsDelivr), so coordinates are exactly upstream's; if that fails they
  fall back to Iconify's copy (same shapes, re-optimised path data). Search uses Iconify.
- Heroicons and Iconoir icons set `strokeWidth: 1.5` in the icon file so the default rendering matches the original.
- Filled variants (Heroicons `-solid`, Iconoir `-solid`, Tabler `-filled`) are not line icons; `fetch.mjs` warns when
  a prototype contains filled shapes.

## Licences

The drawing is the library's work; the motion is yours. All five licences allow changing and redistributing the
drawings, commercially too, as long as the copyright and licence notice go along. Keep `source` in the icon file; when
you ship icons, include the notices:

- Lucide — ISC, © Lucide Icons and Contributors (parts derived from Feather, MIT, © Cole Bemis)
- Tabler Icons — MIT, © Paweł Kuna
- Heroicons — MIT, © Tailwind Labs, Inc.
- Iconoir — MIT, © Luca Burgio
- Feather — MIT, © Cole Bemis

Do not base motion icons on assets whose licence you do not know (for example, icons extracted from an app).
