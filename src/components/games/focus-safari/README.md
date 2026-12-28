# Focus Safari — Thảo nguyên kỳ thú

Routes:
- /dashboard/games?tab=focus — Canvas cover
- /dashboard/games/focus-safari — setup, live focus session, discovery book and results
- /dashboard/games/focus-safari/preview — independent artwork/animation and probability inspector

No external or generated image assets, no additional dependencies, no backend or saved student history. Microphone volume is processed locally using the existing Focus Island hook. No raw audio recording/upload.

## Modules
- `landscape.ts`: layered savanna, acacia canopy, lake/reflections, cached procedural ground, lower distant horizon, restrained vegetation, drifting cloud shadows, wind sweeps and pollen/fireflies, time-of-day palettes, wind and foreground.
- `soft-anatomy.ts`: continuous foreground silhouette and articulated contour limbs for all quadrupeds, with hoof/paw shading and pivoted organic skull frames; bird renderers use continuous neck/body curves.
- `field-detail.ts`: directional guard-hair strokes, wildlife eye and anatomical contour shadows for selected mammals and phoenix.
- `plumage.ts`: curved layered feather shapes with gradient shading and optional feather shafts for ostrich and flamingo.
- `habitat.ts`: shared terrain horizon, pond/bank and obstacle geometry.
- `rig.ts`: Canvas primitives from Focus Island, per-species gait/stride, articulated limbs with hoof/paw/toe distinctions, layered eyes, secondary motion.
- `detail.ts`: seeded, cached local-coordinate fur/hide/feather paths, clipped muscle shading and paired crease highlights. Fine marks are skipped in low detail.
- Independent renderers: `antelope.ts`, `zebra.ts`, `ostrich.ts`, `giraffe.ts`, `elephant.ts`, `hippo.ts`, `rhino.ts`, `lion.ts`, `panther.ts`, `buffalo.ts`, `camel.ts`, `whiteTiger.ts`, `snowLeopard.ts`, `wolf.ts`, `bear.ts`, `flamingo.ts`, `phoenix.ts`. Three natural rare color variants have explicit material palettes (white lion, golden zebra, white elephant), sharing the matching species anatomy and animation.
- `species.ts`: ten common and ten rare/special records, thresholds, rarity, behavior and unique discovery IDs.
- `world.ts`: bounded species zones, gradual entry, short state-based behavior cycles, individual animal steering and separation, shortest visible shore-waypoint routing across four corners, lake collision buffer, drinking trips.
- `engine.ts`: four-level focus classification, streak grace period, elapsed/progress, unique discoveries, queued arrivals, rare checks every 30 active seconds with independent gameplay RNG. No post-session checks and no background catch-up.
- `scene.ts`: renderer dispatch, depth sort, shadows and event particles. `encounterEffects.ts`: bounded arrival effects that begin once the animal is visible, plus bear footfall dust.
- `stage.tsx`: capped high-DPI canvas, elapsed-time render updates, adaptive detail, hidden-tab pause, reduced-motion handling, animation cleanup.
- `game.tsx`, `book.tsx`, `copy.ts`: bilingual classroom setup, gameplay, discovery book and results.
- `preview.tsx`: all 20 individual art views, a static thumbnail gallery, animation selection, speed, zoom, joints, progress, focus, streak, time of day, force spawn and random trial. Test controls do not modify a real session.

The phoenix uses a continuous airborne pose, with separate wing transforms, tucked talons, trailing tail feathers and a ground shadow; it never enters a ground stance.

## Focus rules
Each discovered species has one resident, rendered at 64% of the original world scale, with an additional depth-based perspective adjustment (smaller distant animals). Individual inspection and book portraits keep large, separate framing; the new scale applies only to the live world. Session ends at the configured active duration or 100% progress. Deep focus advances at 100% rate, quiet at 90%, moderate at 15%, loud pauses. Deep streak tolerates a brief interruption, but resets after sustained non-deep focus or a manual pause. Common unlocks are earned at 5/15/25/35/45/55/65/75/85/95%. Rare checks require progress + uninterrupted deep focus and use 12%/8%/4%/2% for existing rare animals; 10%/6%/4%/3%/1.5%/0.5% for the new special animals. Rare events are optional, and each species is discovered at most once in a session. Already earned discoveries remain on finish.

New special eligibility (progress %, deep-focus seconds): white tiger (40,45), snow leopard (50,60), gray wolf (60,75), bear (70,90), flamingo (80,120), phoenix (90,150). Ordinary quiet focus alone reaches 90%; camel at 95% needs some deep focus.

## Verification and limitations
Unit tests validate the focus engine, rare thresholds and random distributions, no duplicate discoveries or catch-up, one resident per species, lake avoidance, entry sequences, deterministic layouts, stance speed and finite balanced drawing commands across all twenty species. Canvas command tests are not a visual pixel comparison or performance benchmark. Navigation is deliberately a lightweight zone/steering simulation, not a full physics system; habitat interactions, body transitions and climb/ground contact are stylized approximations. Real browser visual QA, microphone hardware calibration, and device FPS measurements remain required before claiming production-quality visuals/performance.
