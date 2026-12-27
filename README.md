# NOIR Parfums

A single-page campaign for a fictional perfume house. Explore three fragrances, from the smoke and cedar of Obsidian to the bergamot and iris of Silence.

![NOIR Parfums campaign with the Obsidian bottle on volcanic stone](docs/cover.jpg)

## Interaction design

The collection moves horizontally as you scroll on desktop. On touchscreens, swipe across the bottles or select a fragrance by name. Each bottle opens a portrait with its ingredients, volume and price.

The fragrance study follows a different rhythm. As you scroll, the image changes from bergamot to amber resin to cedar. With reduced motion enabled, the three notes appear in reading order.

## Development

Built with React, TypeScript and Vite. GSAP and ScrollTrigger coordinate the image masks, type and colour transitions. Lenis handles smooth scrolling on desktop.

Tested with Node.js 24 and pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Production preview

```sh
pnpm lint
pnpm build
pnpm preview
```

The build prerenders the page to `dist/index.html`. Serve `dist` at the site root. The portfolio demo has search indexing disabled.

Fragrances and notes live in [src/data.ts](src/data.ts). The [motion module](src/motion.ts) handles scroll behaviour and transitions. All images and fonts are served locally.

## Typography

[Cormorant Garamond](public/Cormorant-OFL.txt) and [Manrope](public/Manrope-OFL.txt) are distributed under the SIL Open Font License.
