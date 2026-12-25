# ROOTED · Living Plant

**The Hidden Intelligence of a Living Plant** — an interactive botanical explorable built for **Explorable Hack Club**.

Every second, an extraordinary biological system is working beneath the surface. ROOTED lets you travel from sunlit leaves into root hairs, xylem vessels, chloroplasts and stomata, and experiment with the environment of a living plant.

## Team

| Name | Role |
| --- | --- |
| Arnav | Lead Coder |
| Prajwal | UI / UX Designer |
| Vivek | Plant Research |

*Made for Explorable Hack Club.*

## Worlds

1. **Underground World** — zoomable soil cross-section, clickable root anatomy, soil-moisture control, mineral ions and a ×400 root-hair microscope.
2. **Water Highway** — animated xylem transport with temperature, humidity and soil-water controls; VPD, transpiration, water potential and cavitation risk.
3. **Solar Factory** — enlarged leaf cross-section, chloroplasts, interactive photosynthesis equation, light-response curve and limiting-factor diagnosis.
4. **Invisible Doors** — guard-cell stomata morphing with turgor, K⁺ influx, ABA drought signalling and a day/night cycle.
5. **Living Lab** — one plant responding visually to soil water, light, temperature and CO₂, with scenario pinning and comparison.
6. **Time Machine** — deterministic 100-day growth simulation with play/pause, speed controls and side-by-side scenario comparison.

## Scientific model

The simulation uses a transparent, deterministic teaching model in `src/model/plantModel.js` grounded in established plant physiology (Tetens VPD, stomatal aperture responses, Blackman's limiting factors, cohesion–tension transpiration, and daily carbon-balance growth). All outputs are **illustrative qualitative indices**, not species-specific measurements. Full assumptions are available in the in-app *Model notes* dialog and in `MODEL_NOTES`.

## Run locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

No backend, login or paid API is required. Progress is stored in `localStorage`.

## Structure

```
src/
  App.jsx                  navigation, shared environment state, progress
  styles.css               botanical design system
  components/              Nav, Controls, ScienceUI, procedural SVG PlantArt
  model/plantModel.js      simplified plant physiology & growth model
  data/science.js          worlds, hotspots, challenges, facts, team credits
  worlds/                  Landing + six interactive worlds
quick-commerce-tycoon/     archived earlier project (preserved)
```
