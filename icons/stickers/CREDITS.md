# Studio pictures: sources and licences

The drawing studio ("Atelier") uses openly licensed pictures stored in this
repository, so the game works offline. No trademarked characters and no
pictures of real people are used: the "K-pop" and "video game" packs are
generic things in those styles (microphones, hearts, light sticks, coins,
gems, castles…).

| Folder | What | Source | Licence |
|---|---|---|---|
| `icons/stickers/kpop/*.webp`, `game/`, `cute/`, `food/`, `cars/` | Sticker packs (3D style), resized to 192 px and converted to WebP | Microsoft Fluent Emoji, https://github.com/microsoft/fluentui-emoji (folder `assets/<name>/3D/`) | MIT License, Copyright (c) Microsoft Corporation |
| `icons/stickers/kpop/lightstick-heart.svg`, `lightstick-star.svg` | Light sticks | Drawn for Petits Jeux | Original to this repository |
| `icons/coloring/*.svg` | Colouring-page line art (only `width`/`height` attributes added) | OpenMoji, https://openmoji.org (files from https://github.com/hfg-gmuend/openmoji, `black/svg/`) | CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/ |
| `icons/scenes/*.svg` | Background scenes (studio, and behind the plain games: `paddock`, `garden`, `seasons`, `theatre`, `picnic`, `stairs`, `room`) | Drawn for Petits Jeux | Original to this repository |
| `js/data/maps/europe.js`, `js/data/maps/us.js` | Map outlines of the geography game ("Les pays"): European countries and the land around them; US states, Canada and Mexico. Projected (Europe: Lambert azimuthal equal-area at 10°E 52°N; US: Albers, Alaska and Hawaii as insets), simplified and rounded by `scripts/make-maps.mjs`; Crimea drawn with Ukraine | Natural Earth 1:50m, https://www.naturalearthdata.com (GeoJSON from https://github.com/nvkelso/natural-earth-vector: `ne_50m_admin_0_countries`, `ne_50m_admin_0_countries_lakes`, `ne_50m_admin_1_states_provinces`) | Public domain (Natural Earth terms of use: "All versions of Natural Earth raster + vector map data found on this website are in the public domain") |

## Fluent Emoji MIT licence

MIT License

Copyright (c) Microsoft Corporation.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## OpenMoji attribution

Colouring pages: emoji line art designed by OpenMoji, the open-source emoji
and icon project. License: CC BY-SA 4.0. The files are shared under the same
licence.
