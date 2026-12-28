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

### Game Cover Images

- Game catalog covers and descriptive/setup cover backgrounds must use raster illustrations created with an image-generation tool and served through an image URL.
- Do not draw or generate game covers with SVG, Canvas, or procedural code, including rasterized SVG/Canvas output.
- Match the actual game's Canvas 2D art direction: stylized 2D cartoon game art, organic vector shapes, clean medium-weight colored outlines, soft cel shading, restrained gradients, harmonious colors, natural proportions, and recognizable gameplay-specific characters and environments.
- Use actual gameplay screenshots as the primary design reference when available; otherwise inspect the game's art source, character silhouettes, colors and environments before generating a cover.
- Use a landscape 16:9 composition with no title, logo, watermark or UI text. Avoid 3D/CGI, chibi, glossy materials, neon, bloom, cinematic effects, watercolor, oil painting, paper textures and traditional storybook illustration styles.
- Store optimized cover assets in `public/game-covers/generated/canvas-style/` and remove superseded covers when replacing them.
- The gameplay illustration standards below still apply to interactive scenes, characters, and animations; they do not require code-drawn cover images.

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


## Teaching Assistant — Project rules (authoritative)

### 1. Product and working rules

- Teaching Assistant serves primary-school teachers and pupils in grades 1–5 (ages 6–11). Teacher management UI must be efficient and professional; student games must be playful, readable, age-appropriate and not babyish.
- Start by reading the relevant route, components, API client, types, translations and actual game engine/renderers. Do not infer backend contracts from labels, mock data or an old prompt. Preserve business logic, permissions, existing data and unrelated working-tree changes when requested to change design/assets only. For investigation-only requests, do not edit files.
- **Precedence:** these project rules and the latest explicit owner request override older design notes in `rule_ui.md`, `template_creae_game.md` and per-game READMEs. Those notes are useful references, but their owl/logo, code-drawn catalog covers, fixed fake counters, legacy asset URLs and outdated framework assumptions are superseded. Use current source/API contracts to establish facts, not to silently normalize bugs.
- No invented APIs, authorization, curriculum metadata, statistics, notification counts or fake submissions. If functionality is not connected, communicate that clearly. Do not add persistence, product features, dependencies, redesign unrelated pages or revert others' changes without a request. Protect secrets, access tokens and student data; never put them in logs/assets/docs.
- New visual identity and games must be original, not visually indistinguishable copies of another product or its characters, artwork, levels, UI or music. Use only assets with an appropriate basis for use. Existing assets do not establish ownership of third-party IP.

### 2. Structure and implementation

| Area | Source of truth |
|---|---|
| Routing, metadata, layouts | `src/app/`; teacher routes `/dashboard/*`; public homework `/homework/[homeworkId]` |
| Teacher flows and navigation | `src/components/dashboard/` (shell, overview, lists, editors, details, pickers, submissions) |
| Game catalog, setup, engine, stage | `src/app/dashboard/games/`, `src/components/games/` |
| Public homework experience | `src/components/homework/take.tsx`, `matching-play.tsx` |
| Typed API, auth and permissions | `src/lib/api/` |
| Localized labels and errors | `src/lib/i18n/`, games `copy.ts` and game-specific copy files |
| UI and assets | `src/components/ui/`, `src/app/globals.css`, `src/components/brand-logo.tsx`, `public/` |

- Use package.json and installed Next docs: App Router 16.x, React 19, TS, Tailwind 4, shadcn/Base UI, Lucide, Query, RHF/Zod, Sonner, Motion, MediaPipe. Thin routes with metadata, client components for hooks/browser APIs; no SSR access to browser storage. Reuse next/link and next/image.
- API client functions under `src/lib/api/` use `NEXT_PUBLIC_API_URL` (no hard-coded IP/domain); authenticated requests use Bearer token; public homework requests intentionally do not. Keep typed `ApiResponse<T>` success/data or error.code handling via `ApiRequestError` and `translateError(locale, code)`. Do not manually set Content-Type when submitting FormData.
- Auth: `auth.ts` uses localStorage `token`, JWT exp/user_id, `getToken/getValidToken/getAccountId/subscribeToToken/setToken/clearToken`. DashboardShell handles expiry / UNAUTHORIZED from queries and mutations, clears query cache and returns to login. Client JWT decoding is not server-side authorization; never fake or bypass auth. Do not put public homework under the authenticated shell.
- TanStack Query: keys include ID/filter; enabled dependent queries, loading/error/empty/retry states; invalidate affected list/detail/summary after success. Abort stale requests where supported; preserve provider defaults (no retry/focus refetch).
- Pagination: BE page_index (1-based), page_size, meta totals; typically 10/20/50. useFilterPage + debounce, reset page on filter/sort/size, preserve selected IDs. Do not treat first page as all data.
- VI/EN via useLanguage(), default vi, persisted locale. Translate labels/errors/aria/game copy in both languages, not payload values. Keep Vietnamese names/IDs. Dashboard uses Asia/Ho_Chi_Minh; respect BE due_date contract.

### 3. Business flows — preserve source contracts

#### Navigation and teacher overview

- Menu order is **Home / Tổng quan, Question bank, Question sets, Homework, Classes, Games, Notifications**. Do not restore removed Statistics or Settings tabs. `shell.tsx` uses shared NavLinks for white desktop sidebar and mobile Sheet; sync active state, breadcrumb, metadata, translations on new routes.
- `home.tsx` + `teacher.ts`: `GET /teacher/overview` returns actual class/student/question/set/homework counts, public/class submission summaries, due-soon work and recent submissions. Use submission-count-weighted average, not an unweighted mean of percentages. Distinguish unknown/missing from zero; never use `lib/dashboard/mock.ts` as real data.
- `/dashboard/notifications` and header bell link to the same screen. Currently no notification API: explicit not-connected state only; no fake badge count, read/unread or notification rows until BE contract exists.

#### Question bank

- Source: question.ts, question-scope.ts, question-bank/editor/detail/ai/filters.tsx. /questions, detail, /questions/:id/summary. Preserve search, filters, pagination, selected IDs and actual usage stats.
- **Important exact API scope:** `shared` = Công khai/Public, `private` = Cá nhân/Personal. `all` is UI filter only; omit scope in request for all. `effectiveScope` treats missing/null/empty as private. Do NOT transmit `public`, `personal` or `is_public` for a question/set. Homework has different semantics.
- Permissions: `canManageQuestion(item, token)` requires private scope AND `created_by` matching current account ID. Enforce before edit/delete/bulk delete mutations as well as UI. Shared questions are read-only but may be selected into assignments or private sets. Do not bypass a permission check just because user can view/select a question. Backend remains authority.
- Models: 13 subjectCodes, grades string "1"–"5", easy/medium/hard. Four types:
  - `multiple_choice`: content.options + answer.correct_index (0-based).
  - `true_false`: answer.correct_bool; false is valid, distinguish from undefined.
  - `matching`: left_items/right_items and `answer.pairs` with left_id/right_id.
  - `ordering`: content.items and answer.correct_order (ordered IDs, not labels).
- Validate unique IDs, complete answers, option indices, explanations; reuse matching-fields.tsx, ordering-fields.tsx and lib/ordering.ts (isFullOrder). Never mutate IDs on reorder.
- Preserve and display real curriculum information where available: textbook_series, semester, topic, lesson, learning_objective, source_references, review_status. Use `ScopeFilter/ScopeBadge/VerificationBadge/QuestionMetadata` from `question-scope.tsx`. Only display verified when value is `verified`, not `needs_teacher_review` or missing. Do not invent lesson/chapter, book, sources or review status.
- AI creation uses `/question-llm/generate` followed by explicit review/edit/validation and save via `/question-llm/bulk`. Quantity currently optional or 1–20, difficulty can be mixed; do not auto-save generated output or fabricate curriculum references.
- Excel import/export: /questions/import/file, /questions/import/job/:id, /questions/export/file. .xlsx <=100 MiB, one active job, poll queued/running/done/failed, row/sheet errors, stop on terminal, invalidate on done. Download blobs with proper filename/revoke URLs.

#### Question sets

- `question-set.ts`, `question-set-list.tsx`, `question-set-editor.tsx`, `question-set-picker.tsx`, `question-set-ai.tsx`. `/question-sets` list/detail/create/update/delete; set input title, description, ordered `questions: string[]` IDs. A question set is a reusable collection, not an assigned homework.
- `canManageQuestionSet` permits private only (teacher endpoints filter ownership). Shared set can be read/used in homework/games but never changed/deleted/attached-to. The target set picker for attaching selected questions must use `privateOnly`. Scope of a source question and target set are different.
- Pickers for source questions/sets support all/shared/private, curriculum badges, search, pagination, selected IDs. Dedupe by ID, preserve order/selections, allow valid shared source questions, avoid copying backend objects into new fake IDs. Read-only shared detail must not expose changing controls or mutations.
- AI sets: choose subject(s), grade/type/difficulty, lesson IDs per subject from /lesson-knowledge; /llm-question-sets/generate (1–50), review and validate drafts, then /llm-question-sets save. Never hard-code curriculum or use lesson title as ID.

#### Classes and students

- class.ts + class-list/editor/detail.tsx. Name required, image optional <=5 MiB; multipart FormData repeated students. Match each roster name line to unused existing entry to preserve its ID (duplicate names possible), send new names as names. Omitted students differs from explicit empty list. Preserve code/status/guardian.
- Show uploaded class image whenever present, fallback only when absent. No replacing user-uploaded image as part of default illustration replacement. Class management detail may include inactive students.
- For classroom games only, use `eligibleStudents` (status exactly active, non-empty name, unique by ID) from `lucky-fishing/use-fishing-round.ts`. Fetch all class pages using `teacher-data.ts/getGameClasses` and roster via classDetail; do not use mock students or assume names unique. Block start on empty/error roster.

#### Homework and submissions

- homework.ts + homework-list/editor/detail/submissions/preview/questions.tsx. /homeworks, /homeworks/download, /homework-submissions/homework/:id. List ?scope=class|public; BE is_public=true for public, omitted for class. Do not assume other API filter semantics.
- **Homework is_public** is boolean — NOT question scope shared/private. Creating class homework requires class_id; public does not. Create sends is_public, title, description, question_ids, due_date (null when unset). Update schema currently has no is_public; for public update class_id is empty and type is locked in edit UI. Do not silently change type, deadline contract or convert public homework to class assignment. Require non-empty title and question list.
- Add individual questions or readable sets (scope filter), unique ordered question_ids, move/remove without mutating source. Real stats/due_state none/open/closed, correct back link. DOCX uses BE subject_title/include_answer and mapped question content/answer/explanation.
- /homework/:id outside teacher shell; GET /public-homeworks/:id, POST /public-homework-submissions (homework_id, student_name, student_answers), no token. Name and all answers required, preserve drafts across questions, lock after successful submit, show server correctness/score only then. If BE returns answer in public payload, hiding UI is not security; coordinate BE.
- question_id + selected_index/selected_bool/selected_pairs/selected_order per type. Complete matches/order; false/0 valid. Server grading authority. Public allows separate guest attempts, class one submission per student per product rule; do not invent parent/student auth or match guests to roster by name.

### 4. UI, current brand and illustration rules

#### Design system

- Follow `globals.css`, `components/ui/`, existing dashboard lists/forms. Nunito with Vietnamese support, title typically 32px/800, section 20–24px/800, body 14–16px, secondary 13–14px; avoid gratuitous uppercase/tiny/thin text or extra fonts.
- Dashboard bg `#f3faf4`, white cards, text `#1c1c1c/#3c3c3c`, muted `#6b7280/#8b938c`, soft border `#eef3ee`. Green primary/success, blue info/secondary, yellow waiting, red error/destructive, purple special. Pastel badges with readable text/icon, not color alone. Green hero `#173e30`.
- Shared Button: default #2FCB4E lip #249A3B, secondary #4C8DFF lip #3A74DB, outline white/gray, destructive red, ghost/link no lip; radius 12px, h-11 or sm h-10. Keep press, focus, disabled/loading states.
- List/filter cards 24–28px radius, soft border/shadow, 4px spacing, 48px search/input ~16px radius. Shared selectors/filters/badges/dialogs/sheets/skeletons/toast. Label, validate, confirm deletion; no filler text or fake badges.
- Sidebar 248px desktop, Sheet mobile, Lucide 20px; active #e9f8e4/#2f9d32. Breadcrumb/bell/language header. Public homework touch-friendly. Functional SVG icons allowed; no code-drawn covers. Game themes vary, controls/results consistent.

#### Brand (current — do not revive old owl)

- Original red panda mascot: rust orange/cream/chestnut fur, long ringed tail, dark teal neckerchief and golden leaf clasp; one recognizable character, anatomy/colors/style consistent across poses. Do not bring back green owl, glasses/mortarboard or imitate another app's mascot.
- brand-logo.tsx shares sidebar/login: generated mascot + HTML Nunito **Teaching Assistant** (not Teaching Assignment). public/brand/: mascot-logo.webp (book), mascot-games.webp (controller), mascot-teacher.webp (checklist), mascot-student.webp (writing), transparent 512². login-landscape.webp 16:9; homework-landscape.webp 3:1, no text. Student panel stays UI.
- Old URLs `/logo.png`, `/games-owl.webp`, `/home_work.png`, `/login/background.jpg`, `/homework_submission_image/background.png` are removed. Do not restore or use them. Changes to branding must not overwrite unrelated modules or user-uploaded pictures. Generate new artwork with an image tool, not SVG/Canvas code.

#### 27 default education icons

- public/education-icons/: 27 raster WebP, stylized organic 2D, clean medium outlines, soft cel shading, harmonious colors, transparent, no text; list 256²/header 384²; readable 64–112px. Generate with image tool, crop/optimize.
- 13 `subjects/<subject>.webp` exact subjectCodes; same subject same image. 5 `question-sets/question_set_1.webp` … `_5.webp`, deterministic hash of set ID. `classes/class.webp` fallback only. 4 `homework/homework_1.webp` … `_4.webp`, shared `homeworkImage(id)` helper for list/detail; same ID must not change by render.
- Four header icons: `headers/questions.webp`, `headers/question-sets.webp`, `headers/classes.webp`, `headers/homework.webp`. Removed URLs: `question_image/`, `question_set_image/`, `class_image/`, `homework_image/`, `common.png`, `question_set.png`, `classes.png`, `see_homework.png`. Keep current URL patterns, update all references when replacing an asset and delete superseded files only after verifying no consumers. Never replace uploaded class photos.

### 5. Games: catalog, architecture, rules

#### Current inventory (16 games)

| Catalog tab | Route slug under /dashboard/games/ | Current gameplay |
|---|---|---|
| random | lucky-fishing | Random named students via cast, bite, struggle and catch; possible escape |
| random | lucky-marble-race | Marbles through maze, finish ranking |
| random | lucky-duck-race | Ducks down rapids, finish ranking |
| random | lucky-ufo | UFO visits city and selects student |
| random | dino-chase | T-Rex chase with escape/catch |
| random | hot-potato | Cartoon bomb passing with countdown |
| random | crazy-claw | Arcade claw picks plush, reveals name |
| random | crazy-octopus | Divers dodge playful octopus |
| random | cat-and-mouse | Cat chases mice through furniture |
| random | cowboy-lasso | Cowboy rides meadow and catches a cow |
| knowledge | knowledge-journey | Answer to progress, evolve, fight bosses and earn badges |
| knowledge | tug-of-war | Two teams answer balanced questions, correct answers pull flag |
| knowledge | territory-war | 2–4 teams earn adjacent hex territory, attack/build/use skills |
| knowledge | head-motion-quiz | Turn head left/right to choose answer |
| focus | focus-island | Quiet room grows a living island ecosystem |
| focus | focus-safari | Focus unlocks 20 wildlife/mythical discoveries |

- New game: app/dashboard/games/<slug>/page.tsx, components/games/<module>/; catalog.tsx + copy.ts VI/EN + correct tab/slug/cover, metadata, shell game-exemption (preview too). Back to ?tab=random|knowledge|focus. Preview not catalog game.
- Setup/live independent of dashboard shell. Toolbar back left/title center/class+audio+fullscreen, clear config card on raster cover, stage uses most screen (16:9). Reuse FishingSetup, result cards, use-game-fullscreen.tsx, use-game-audio.ts, GameDialogue and CSS modules.
- Games are independent classroom sessions; no persisted progress/history/student score, accounts, daily quests or backend writes by default. Separate engine state, plan/timer/RNG, renderer and UI; add persistence only on explicit request. Never submit game results as homework submissions.

#### Random games: data, fairness and exit semantics

- FishingSetup + teacher-data.ts + eligibleStudents + round-plan.ts: real active roster, select 1..eligible/all, cap on change, fishing defaults all/others 1; no start with empty/error/loading roster.
- Draw before animation: randomIndex (crypto/rejection), drawOrder (Fisher–Yates), planAttempt/planRace. Separate gameplay/visual RNG; no reroll on skip/resize/locale/FPS. Race visuals follow planned arrival order.
- Commit once on successful reveal (phase/ref/id guard), failures leave pool, never repeat student ID in session. Skip planned outcome; early finish keeps only committed results. Reset/replay preserve scope (race excludes already called students).
- `race-game.tsx` shares marble/duck flow; `canvas-selection-game.tsx` shares claw/octopus/catMouse/cowboy flow with plan, painter, timeline and dialogue; fishing/UFO/dino/potato have own engine. Reuse relevant abstraction when appropriate.
- Build-up/action/climax/reveal, name largest, rank if race, summary after individual results. student-tags.ts/moving-name-tags.ts, race labels: wrap names, high contrast, no overlap; HUD fixed. Playful non-graphic action, no humiliation.

#### Knowledge games: question semantics and fairness

- Real set detail via typed client, playable/grade in knowledge-journey/engine.ts. Readable shared/private, no fake questions, ScopeFilter when adding/updating picker (some legacy setups lack it). Exclude unsupported types.
- Guard phase/turn/reply/sequence, no double grading or retry spam; handle false/0, ID mappings, explanation, timeout/pause/retry/finish, valid question supply. Engine drives visuals/results.
- **Knowledge Journey** (knowledge-journey/data, engine, setup, game, stage, questions, artwork): all four types; creature/world/set/count/difficulty, up to 8 worlds, boss HP beatable within allocated turns, HP/energy/evolution/ultimate/combo/badges. First try vs retry/recovery/practice distinct. Current 25 creature lines, variable forms. public/pokemon/ legacy assets do not establish rights; no new franchise artwork, prefer original creatures.
- **Tug of War** (tug-of-war/balance, engine, setup, stage, game): MCQ/true_false, 2 teams auto/manual/representatives; dedupe, pair same difficulty first, prefer same type/subject/grade, warn cross-level fallback. Both teams answer per round before result; correct pulls, wrong/timeout 0; optional combo/weight (verified balance only); position ±100, win line/final position, fair reserve or tie.
- **Territory War** (territory-war/board, engine, setup, game, canvas, rule-guide): 2–4 teams, seeded hex board/terrain value/difficulty; all four valid types, finite supply by difficulty. Legal claim/attack/build/skill targets respect ownership/adjacency/rules/supply. Correct answer changes board, no reused IDs/illegal moves; engine turn/phase/score/victory.
- **Head Motion Quiz** (head-motion/game, quiz, motion, use-camera): valid MCQ only, distinct correct+distractor original indices/random sides. MediaPipe FaceLandmarker, one face, center/left/right calibration, return center each answer. No commits while missing face/feedback; mirrored direction. Video only, permissions/secure context/error states, release track/model/RAF/fetch. No recording/upload/identity recognition.

#### Focus games: quietness proxy, not true individual attention measurement

- Browser mic after consent (focus-island/use-microphone.ts); relative digital RMS in dBFS, not calibrated SPL/individual attention. Sensitivity, duration, pause/resume; no shaming, recording/upload/storage/playback. Release tracks/context, hidden tab pause, no catch-up.
- **Green Island** engine: 0/10/25/45/65/85%; quiet 100%, slight noise 18%, loud penalty 0/25/50%. Duration ideal quiet time, complete at 100%, not fixed deadline. Progress can fall, visual developed high-water retains achievements; hysteresis, seeded ecology/behavior, ambient dolphins from start. Release mic on finish; world stays animated.
- **Focus Safari** species.ts = 20 (10 common + 10 rare/special), NOT 8+4. Common thresholds 5/15/25/35/45/55/65/75/85/95%. Deep/quiet/moderate/loud rates 100/90/15/0%; end at active duration or 100%. Streak grace/manual pause reset. Rare checks each 30 active sec eligible progress+streak, species chance/independent RNG; no guarantee/duplicate/post-end/catch-up. Settle earned/pending, one resident/species, distinct art and habitat/path/pond, book/preview framing separate; mythical phoenix fly-only.
- Focus /preview inspectors and engine/scene tests: debug progress/spawn/probability/animation never alter session. Live world/inspector strictly procedural Canvas 2D, no image sprites/AI runtime/3D. Static generated cover/setup is exception; supersedes older README Canvas-cover note.

### 6. Game art implementation and asset pipeline

- **Static cover/setup/branding** = image tool raster, never SVG/Canvas/procedural output. **Interactive gameplay** = Canvas 2D/Path2D/Bézier, layered gradients/procedural/CSS as appropriate. Cover 16:9, actual screenshot or art source as reference, theme/mechanic/colors replicated faithfully, no UI/text/logo/watermark. Apply Game Cover Images above; no generic AI poster/3D/chibi/neon/texture.
- Every catalog game uses `public/game-covers/generated/canvas-style/<slug>.webp`. Match playable theme/mechanic, not generic attractive scene; retain exact matching slug, correct aspect ratio, inspect crop at thumbnail/full setup. Update *all* URL consumers (catalog, setup page, CSS backgrounds) before deleting replaced assets. Never restore old `game-covers/cartoon/` or use code-drawn fallback covers.
- Apply Game Graphics and Character Illustration Standards above. Organic anatomy/silhouette/species materials, separate form and movement per evolution (not recolor/resize), connected articulated limbs, natural gait and idle/action secondary motion. Prioritize quality, not generic round bodies/big eyes.
- Layer foreground/mid/background, depth ordering, contact shadows, natural habitats/obstacles, ambient motion. Camera supports storytelling/readable goals, never hides name tags, question panels, clock, controls or win lines. Show important labels above moving objects, handle many students and Vietnamese names. Use consistent game shared panels/buttons and overall visual language.
- Engine/plan/timeline separate from painter; RAF dt, separate seeded visual RNG, bounded caches, avoid per-frame React state. cartoon-art.ts/fitStage 960×540, ResizeObserver/capped DPR; focus DPR 2.5/adaptive detail. Finite transforms, save/restore, resize, hidden/reduced motion. Clean RAF/timers/observers/listeners/stream/context/fetch; no double loops or FPS-based progress.
- Audio: shared `use-game-audio.ts`, `public/audio/games/` and CREDITS.txt. Enable after user interaction, appropriate action cues, stop/mute correctly on controls, pause/finish/unmount as applicable. Verify asset rights/credits; use original/licensed sounds, do not fetch/recreate protected music. No mic audio playback.

### 7. Acceptance and before finishing

- Verify scope and working tree, exact APIs/permissions, no secrets/fake data/unrelated changes. Desktop/mobile VI/EN, accessible labels, error/empty/loading.
- Test touched CRUD/filter/pagination, shared/private restrictions, dedupe/reorder, import/AI, roster/image, class/public homework + public answer/submit/feedback; disclose untested BE.
- Game QA: tab/back/cover/setup, roster/set, start/skip/pause/resume/finish/replay, failed/stopped outcomes, dedupe/fairness/timeout. Focus mic/noise/streak/rare, camera calibration/missing face. Inspect 1366×768/1920×1080 fullscreen, 30–40 students, mobile/tablet; no claim of FPS/visual QA from compile-only.
- Asset QA: correct path/dimensions/alpha, subject, crop/readability on page, all URLs resolve, no obsolete references, no user files removed, only required optimized WebP in public.
- Run `npx --no-install tsc --noEmit --incremental false`, targeted ESLint and git diff --check; Next typegen/build if needed. Focus engine/scene tests: compile to /tmp and node --test per game README. Separate pre-existing issues; do not mass-fix unrelated lint.
- Report exactly which work and checks are done, what remains unverified (browser/auth/BE/hardware/FPS/permissions), and decisions made without guidance. Do not claim a legal guarantee for assets or privacy/security from UI alone. Preserve Next-generated blocks at the top. Do not commit/push/deploy unrelated worktree changes without user instruction.
