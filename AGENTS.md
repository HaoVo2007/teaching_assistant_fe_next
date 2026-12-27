<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->


## Game Graphics and Character Illustration Standards

### Scope

These instructions apply to all game graphics, characters, animals, creatures, monsters, environments, visual effects, and animations.

They do not apply to unrelated application features, API integrations, authentication, or business logic.

### Core Visual Principles

- Prioritize visual quality over implementation simplicity.
- Target professional, high-quality 2D cartoon game illustrations.
- Prefer organic, expressive, detailed, and visually appealing characters.
- Use SVG or Canvas 2D with advanced illustration techniques.
- Prefer code-generated graphics over external image assets.
- Do not introduce 3D rendering unless explicitly requested.
- Ensure all graphics are appropriate for elementary school students.

### Mandatory Illustration Techniques

Apply the following techniques wherever visually appropriate:

| Technique | Requirement |
|---|---|
| Organic Bézier Paths | Create smooth, natural, anatomically coherent shapes. |
| Multi-layer Shading | Separate base colors, shadows, midtones, and highlights to create depth and volume. |
| Simulated Ambient Occlusion | Add subtle contact shadows around joints, folds, and overlapping body parts. |
| Rim Lighting | Add controlled edge lighting to enhance silhouettes and visual depth. |
| Specular Highlights | Create natural reflections on eyes, skin, scales, horns, and claws. |
| Color Gradients | Use harmonious linear and radial gradients to avoid flat surfaces. |
| Procedural Textures | Generate species-specific fur, scales, feathers, skin patterns, and surface details. |
| Variable Stroke Width | Vary outline thickness to emphasize depth, silhouettes, and anatomical details. |
| Secondary Animation | Animate tails, ears, wings, feathers, and other secondary body parts naturally. |
| Squash and Stretch | Apply controlled deformation to create fluid and expressive cartoon movements. |

### Character Anatomy and Design

- Every animal species must have a unique and recognizable silhouette.
- Design organic anatomical shapes instead of assembling primitive geometric shapes.
- Body parts must connect naturally and maintain coherent proportions.
- Include species-specific anatomical features.
- Create expressive eyes with detailed pupils, irises, reflections, and eyelids.
- Use natural facial expressions appropriate to the character's personality.
- Maintain consistent lighting direction across all body parts.
- Use harmonious color palettes with sufficient visual contrast.
- Use layered foreground and background body parts to simulate spatial depth.
- Add appropriate surface details without introducing excessive visual noise.
- Maintain a polished, hand-crafted illustration aesthetic.

### Character Variants

Different species, elements, and character variants must be visually distinguishable.

Do not rely exclusively on recoloring an existing character.

Where appropriate, introduce differences in:

- Body silhouette and proportions
- Head and facial structure
- Eyes and expressions
- Horns, ears, wings, and tails
- Fur, scales, feathers, and skin patterns
- Posture and movement
- Element-specific anatomical features
- Materials and visual effects

### Character Growth and Evolution

Each evolution stage must have its own recognizable anatomical design.

Evolution must not be implemented solely by increasing character size or changing colors.

Progressively modify:

- Head-to-body proportions
- Body structure and silhouette
- Facial maturity
- Limb length and strength
- Horn structure
- Wing shape and size
- Tail structure
- Surface textures and anatomical details
- Posture and personality
- Element-specific features

Early stages should appear cute, friendly, and playful.

Advanced stages should appear mature, powerful, majestic, and visually impressive.

Every evolution should feel like a meaningful transformation rather than a resized version of the previous stage.

### Animation Standards

Implement animations appropriate to the character and gameplay:

- Idle breathing
- Natural blinking
- Facial expressions
- Ear movement
- Tail movement
- Wing movement
- Walking and running
- Jumping and landing
- Sleeping
- Celebration
- Evolution and transformation

Use appropriate animation principles:

- Anticipation
- Ease-in and ease-out
- Follow-through
- Overlapping action
- Secondary motion
- Squash and stretch

Avoid rigid, mechanical, synchronized, or unnatural movements.

### Visual Effects

Use polished visual effects where appropriate:

- Soft shadows
- Ground contact shadows
- Particle effects
- Magical energy
- Elemental effects
- Evolution flashes
- Light rays
- Subtle environmental motion

Visual effects must enhance the character design, not compensate for poor illustration quality.

### Technical Architecture

- Prefer React, TypeScript, SVG, and Canvas 2D.
- Inspect and reuse existing project rendering utilities.
- Separate rendering, animation, and gameplay logic.
- Reuse common illustration techniques and anatomical components where practical.
- Keep species-specific anatomy and silhouettes independent.
- Avoid premature abstraction and unnecessary rendering engines.
- Do not build a universal procedural animal engine unless explicitly requested.
- Use requestAnimationFrame for continuous Canvas animations.
- Clean up animation frames, timers, and event listeners.
- Optimize rendering for desktop, tablet, and mobile devices.
- Avoid unnecessary dependencies.
- Do not use external character images unless explicitly approved.

### Strictly Prohibited Practices

- Using emojis as primary game characters.
- Using stick figures or placeholder illustrations in final implementations.
- Creating entire characters from basic circles, rectangles, ellipses, or triangles.
- Using identical silhouettes for different animal species.
- Implementing evolution solely through scaling or recoloring.
- Using flat, single-color surfaces without appropriate visual depth.
- Using excessive glow or particle effects to conceal poor character design.
- Introducing unnecessary 3D rendering.
- Treating successful compilation as proof of visual quality.

### Mandatory Visual Quality Verification

Before completing a graphical implementation:

1. Render the actual character or game scene when the environment supports it.
2. Visually inspect the rendered output.
3. Verify anatomical proportions and recognizable silhouettes.
4. Verify natural connections between body parts.
5. Verify consistent lighting, shading, and surface details.
6. Verify smooth and expressive animations.
7. Verify that character variants and evolution stages are visually distinct.
8. Refine simplistic, unfinished, or visually unappealing illustrations.
9. Verify responsive rendering and acceptable performance.
10. Explicitly report any visual checks that could not be performed.

Passing TypeScript, ESLint, tests, and production builds alone does not establish that the graphical implementation meets the visual quality requirements.

Do not consider a graphical implementation complete until both technical correctness and visual quality have been evaluated.