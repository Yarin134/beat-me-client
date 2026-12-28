# Beat Me

פרויקט חשיבה חישובית ותכנותית - סמסטר א

A music discovery demo by Yarin and Shaked. Browse a personal mix, search by title prefix, explore four activities and save songs. **Playback is simulated:** there is no audio, streaming integration, database or running Python service.

## Run locally

Use Node.js 24 and npm. From `beat-me-client`:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Start with the demo profile or choose **Set up your taste**. Try `bel` and `run` in Search. Press Ctrl/Cmd+K to jump there. No account, API keys, Python environment or extra asset downloads are needed.

```sh
npm test           # Node contract tests
npm run lint
npm run typecheck
npm run build      # type-check and bundle into dist
npm run preview    # serve the production build locally
```

Production hosting needs SPA fallback to `index.html` for direct route visits.

## How it fits together

- React, TypeScript, Vite, React Router data routes, MUI, Lucide, Motion for React and locally bundled Manrope and Barlow Condensed.
- `src/main.tsx`, `src/data.ts`: navigation, loaders, actions, pending states and theme.
- `src/pages`: discovery, search, onboarding, preferences and library.
- `src/components`: shared song views and the cross-route player. `src/style.css` contains responsive styles.
- `src/mocks/catalog.ts`: 40 songs, 20 artists, eight genres, four activities and the demo profile.
- `src/services`: typed interface, mock implementation and adapter selection. Replace the selection in `index.ts` when a real adapter exists. Never expose Python list offsets to components.
- `public/art`, `src/art.ts`: local original illustrations and simulated durations. `artwork-temp.py` is the optional offline illustration source (Pillow, NumPy and Windows Arial fonts), not a backend or build step.

The mock adds latency. Profile and hearts use only this browser origin's `localStorage` key `beat-me.profile.v1`. Clear that key and reload to restore the demo. This is not secure user storage; use fictional data. History, play queue and controls reset on reload.

[Feature walkthrough](docs/FEATURES.md) · [Integration handoff for Shaked](docs/BACKEND_CONTRACTS.md)
