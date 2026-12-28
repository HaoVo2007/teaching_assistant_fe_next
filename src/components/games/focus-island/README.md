# Focus Island

- Catalog: `/dashboard/games?tab=focus`
- Game/setup: `/dashboard/games/focus-island`
- Graphics inspector: `/dashboard/games/focus-island/preview`

The approved phase-one art remains code-generated, including the catalog cover. All new imagery uses Canvas 2D and procedural TypeScript, with no image files, external SVG artwork, 3D models, AI calls or additional packages.

## Architecture

- `art.ts`: bounded Path2D cache, seeded randomness, growth easing, wind, organic Bézier contours, gradients and contact shadows.
- `terrain.ts`: ocean currents and foam, coastline, layered terrain, soil and grass; terrain slab cache lives in the scene.
- `plants.ts`: branching apple, orange and cherry trees; cached procedural foliage, fruit, wildflowers with independent stem/bloom growth.
- `garden.ts`: pond, lotus, palm fronds, pine branches, sunflower, shrubs and mushrooms.
- `dolphins.ts`: three ocean dolphins on staggered patrol routes, curved breach arcs and entry splashes, submerged color and waterline clipping; ambient from the start.
- `rabbit.ts`, `animals.ts`: procedural anatomy and materials, secondary motion, deterministic multi-phase behavior cycles and target-directed travel; fish constrained to the pond. Animations are scheduled paths rather than a physics/boids simulation.
- `environment.ts`: morning/day/sunset/night palettes, automatic time, reusable bounded particle pool (petals, leaves, pollen, fireflies, bubbles and celebration).
- `scene.ts`: seeded generation, per-entity unlock and growth curves, depth sorting, environment reactions, isolated review views.
- `stage.tsx`: DPR capped at 2.5, stable RAF loop, simulation clock, adaptive detail in auto mode, hidden-tab/reduced-motion handling and resize cleanup.
- `engine.ts`: independent microphone classifier and focus session progression.
- `use-microphone.ts`: browser-only Web Audio RMS analysis, cancellation and track/context cleanup. No recording, uploading, persistence or microphone playback.
- `game.tsx`: bilingual setup, duration, sensitivity, energy penalty, quality/environment, play, pause/resume, summary and replay.
- `preview.tsx`: manual development percent, all six milestones, object/animation views, wind/seed/quality/time/noise simulation, FPS/object estimates and celebration.

## Gameplay semantics

Six thresholds: 0, 10, 25, 45, 65 and 85%. The configured duration represents the time needed if quiet throughout. Quiet earns energy at full speed; slight noise earns 18%; sustained loud noise pauses growth and applies the selected energy penalty (0%, 25%, or 50% of the normal per-second accrual). The visual ecology follows the high-water mark, so achievements never disappear. At 100% the microphone is released and the completed ecosystem continues moving. Hiding the tab pauses progress and releases microphone resources. Measurements are relative dBFS, not calibrated sound pressure.

## Checks

```sh
npx --no-install next typegen
npx --no-install tsc --noEmit --incremental false
npx --no-install tsc src/components/games/focus-island/{engine,scene}.test.ts --outDir /tmp/focus-island-tests --module commonjs --target es2020 --esModuleInterop --skipLibCheck
node --test /tmp/focus-island-tests/{engine,scene}.test.js
```

Command-level checks cover six thresholds, noise hysteresis, growth retention, deterministic generation, animal movement bounds, all isolated views and finite/balanced canvas instructions. Actual browser pixels, classroom microphone permission flows, device FPS and responsive layout require a running browser. The development server cannot bind a port in the current sandbox.
