# Completed Work

Implementation records should be appended chronologically. Mark a step complete only after its “Done when” check passes.

## Current status

- Project structure and GitHub Pages deployment preparation created.
- Implementation authority and sprite guidance configured.

## Completed implementation steps

<!-- Agent-maintained: add one dated section per verified implementation step. -->

### 2026-11-30 — Sprite prompt guide corrected

Changed:
- Added `SPRITE_PROMPTS.md` beside `IMPLEMENTATION_PLAN.md`.
- Aligned pony, cloud, star, and optional dimensions with the project canvas and source filenames.
- Documented validation rules, 24 × 16 pony frames, row 8/column 0 tail anchor, palette, and text-grid-only handoff.

Verification:
- Markdown and workspace instruction diagnostics completed without errors.

### 2026-11-30 — User-provided sprite requirement removed

Changed:
- Updated `docs/requirements.md`, `SPRITE_PROMPTS.md`, `.github/copilot-instructions.md`, and `docs/todo-and-tech-debt.md` so implementation-owned text-grid artwork replaces user handoff requirements.
- Converted remaining sprite checklist items into project creation tasks.
- Removed user-provided, supplied-grid, and user-handoff wording from project documentation.

Verification:
- Markdown diagnostics passed for all updated files.
- Workspace search found no remaining user-supplied sprite instructions.

### 2026-11-30 — Required sprites created

Changed:
- Created `PONY_FRAMES.txt`, `CLOUD_SMALL.txt`, `CLOUD_LARGE.txt`, `STAR_SMALL_FRAMES.txt`, and `STAR_BIG_FRAMES.txt` in `assets/sprites/`.
- Added the project palette and matching constants to `js/app.js` below `CONFIG`.
- Kept the pony at 3 × 16 × 24 with a tail pixel near row 8, column 0.

Verification:
- Exact dimensions and allowed palette characters validated by script.
- JavaScript diagnostics reported no errors.
- Local preview loaded successfully at `http://127.0.0.1:4173/`.

### 2026-11-30 — Step 5: Wish clouds

Changed:
- `js/app.js`, `css/styles.css`.
- Added immediate and recurring wish-cloud spawning, ordered looping wishes, empty-cloud behavior, tail-anchor positioning, randomized delta-time drift, viewport removal, and visibility pause/reset behavior.
- Translated verified `CLOUD_SMALL.txt` and `CLOUD_LARGE.txt` grids into JavaScript constants and added responsive pixel-cloud styling.

Verification:
- Diagnostics reported no errors.
- A foreground `360 × 640` browser check confirmed ordered wish nodes spawning and leaving the DOM as they moved outside the viewport; document size remained `360 × 640`.

### 2026-11-30 — Step 6: Title and viewport polish

Changed:
- Tuned the title for portrait and short-landscape layouts.
- Made wish-cloud mutation/removal iteration safe.
- Verified the updated pony grid is the runtime `PONY_FRAMES` constant.
- Confirmed reduced-motion behavior for pony, stars, rainbow-adjacent motion, and cloud velocity.

Verification:
- Diagnostics reported no HTML, CSS, JavaScript, Markdown, or workflow errors.
- Foreground browser checks passed at `360 × 640`, `640 × 360`, and `1440 × 900`.
- Document and viewport dimensions matched at all three sizes.
- Title remained inside its viewport and no horizontal overflow occurred.

### 2026-11-30 — Step 7: Documentation and deployment preparation

Changed:
- Replaced starter `README.md` content with postcard editing, local-run, sprite, and GitHub Pages instructions.
- Preserved `.nojekyll` and `.github/workflows/deploy-pages.yml`.
- Verified relative asset and script paths in `index.html`.

Verification:
- README and workflow diagnostics passed.
- HTML/CSS/JavaScript diagnostics passed.
- The deployed-root workflow remains configured for pushes to `main` and manual dispatch.

### 2026-11-30 — Improvement I1: Right-to-left wish clouds

Changed:
- Set `CONFIG.spawnEveryMs` to 5000 ms.
- Changed wish-cloud spawning from the pony tail to the right viewport edge.
- Enforced leftward-only cloud drift and a maximum of three DOM cloud nodes.
- Preserved wish ordering, empty-cloud support, visibility pause/reset behavior, and removal after crossing the left boundary.

Verification:
- JavaScript, CSS, and HTML diagnostics reported no errors.
- A `360 × 640` browser check showed three ordered wish clouds and no document overflow.
- Cloud positions confirmed right-edge spawning and leftward movement.

### 2026-11-30 — Separate postcard configuration file

Changed:
- Added `js/config.js` as the owner-editable source for `CONFIG`.
- Removed `CONFIG` from `js/app.js`.
- Loaded `js/config.js` before `js/app.js` in `index.html`.
- Updated `README.md` with the new editing location.

Verification:
- HTML and JavaScript diagnostics reported no errors.
- Reloaded the local preview and confirmed the postcard title and wish clouds still initialize from `CONFIG`.

### 2026-11-30 — Configurable cloud count, speed, and spawn timeout

Changed:
- Added `cloudMaxCount`, `cloudSpeedPxPerSec`, and `spawnTimeoutMs` to `js/config.js`.
- Updated cloud spawning and flight behavior to consume those settings.
- Updated `README.md` and current requirement documentation.

Verification:
- HTML, CSS, JavaScript, and Markdown diagnostics reported no errors.
- Confirmed stale `spawnEveryMs` references are absent from runtime code.

### 2026-11-30 — Pony front-layer stacking

Changed:
- Set the postcard canvas to `z-index: 2` so the pony and rainbow render above wish clouds.
- Set wish clouds to `z-index: 1` and kept the title at `z-index: 3`.

Verification:
- CSS and HTML diagnostics reported no errors.
- Confirmed the title remains the highest foreground layer and cloud nodes no longer sit above the canvas.

### 2026-11-30 — Improvement I2: Three responsive cloud spawn zones

Changed:
- Added round-robin upper, middle, and lower cloud spawn zones.
- Added title-safe and viewport-safe zone boundaries.
- Kept spawned clouds fixed in their assigned horizontal lane with right-to-left drift.

Verification:
- JavaScript, CSS, HTML, and Markdown diagnostics reported no errors.
- Confirmed no overflow at `360 × 640`, `640 × 360`, and `1440 × 900`.
- Confirmed three clouds distributed across the three zones and below the title.

### 2026-11-30 — Improvement I3: Pony entrance animation

Changed:
- Added a time-based eased pony entrance from behind the left viewport edge.
- Added a 1.8-second normal entrance and a 350 ms reduced-motion entrance.
- Added a completed-state check so horizontal position remains centered after arrival.
- Preserved wing animation and vertical bob after entrance.

Verification:
- JavaScript and HTML diagnostics reported no errors.
- At `360 × 640`, canvas pixels showed the pony entering from the left and reaching the centered horizontal range.
- Document width and height matched the viewport with no overflow.

### 2026-11-30 — Improvements I4/I5: 64×64 JSON runtime sprites

Changed:
- Converted pony, cloud, and star runtime sprites to 64 × 64 JSON assets under `assets/sprites/`.
- Added JSON fetch/loading validation in `js/app.js`.
- Updated drawing and scale calculations to use JSON `.pixels`, `.size`, and palette metadata.
- Added `scripts/generate_sprites.py` for regenerating JSON sprites from project text grids.

Verification:
- All nine JSON sprite files passed 64-row and 64-column validation.
- All nine JSON fetch URLs loaded successfully in the browser.
- A foreground browser check rendered three wish clouds and no viewport overflow.

### 2026-11-30 — Improvement I6: Final three-viewport acceptance

Changed:
- Completed final runtime verification across portrait, short landscape, and desktop viewports.
- Verified JSON sprite loading, wish ordering, cloud limits, and no-overflow behavior.

Verification:
- `360 × 640`: 3 clouds, ordered wishes, no overflow.
- `640 × 360`: 3 clouds, ordered wishes, no overflow.
- `1440 × 900`: 3 clouds, ordered wishes, no overflow.
- All nine JSON sprites passed fetch and 64 × 64 dimension/row checks.

### 2026-11-30 — Star sprite size correction

Changed:
- Restored `STAR_SMALL` JSON frames to 5 × 5 declared dimensions.
- Restored `STAR_BIG` JSON frames to 9 × 9 declared dimensions.
- Removed per-star scale overrides.
- Added one shared integer sprite draw scale used by pony and star rendering.
- Updated JSON validation to use each sprite's declared dimensions.

Verification:
- Browser fetch checks confirmed 5 × 5 small-star files and 9 × 9 big-star files.
- JavaScript and Python diagnostics reported no errors.

### 2026-11-30 — Rainbow centered on pony

Changed:
- Replaced the legacy row-8 tail anchor with the pony sprite's exact horizontal and vertical center.
- Updated rainbow history rendering so the newest segment ends at the pony center.

Verification:
- JavaScript diagnostics reported no errors.
- Foreground browser reload passed with no horizontal or vertical document overflow.

### 2026-11-30 — Longer rainbow trail

Changed:
- Increased rainbow history to 240 samples.
- Increased leftward history spacing to 5 internal pixels per sample.

Verification:
- Browser check confirmed foreground pixels beginning at the left canvas edge (`minX: 0`).
- JavaScript diagnostics reported no errors and viewport overflow remained zero.

### 2026-11-30 — New 64×64 PONY_NEW sprite

Changed:
- Added `assets/sprites/PONY_NEW.json` with three 64 × 64 frame grids in the project palette.
- Updated `scripts/generate_sprites.py` to generate the separate new pony asset.
- Switched `js/app.js` to load `PONY_NEW.json` as the runtime pony sprite.

Verification:
- Python validation passed for 3 frames, 64 rows, 64 columns, allowed palette characters, and zero non-wing frame differences.
- JavaScript and Python diagnostics reported no errors.
- A `1440 × 900` browser reload rendered the new pony with the title, rainbow trail, stars, and wish clouds without overflow.

### 2026-12-01 — Obsolete cloud sprites removed

Changed:
- Removed `assets/sprites/CLOUD_SMALL.json` and `assets/sprites/CLOUD_LARGE.json`.
- Removed cloud sprite variables, loading, and generator logic from `js/app.js` and `scripts/generate_sprites.py`.
- Removed cloud sprite requirements and prompts from project documentation and sprite tracking.
- Preserved the CSS/HTML wish-cloud nodes and their animation behavior.

Verification:
- Workspace searches found no cloud sprite runtime or generator references.
- The historical completed records were retained unchanged.

### 2026-12-01 — Improvement I7: Birthday music and volume controls

Changed:
- Added looping playback for `assets/sprites/happy_birthday_8bit_drive.mp3` with medium 50% initial loudness.
- Added bottom-right mute/unmute and loudness controls with pixel-style pastel treatment.
- Added keyboard-visible focus states and an accessible autoplay-fallback start button.
- Preserved playback state and looping by keeping the same `Audio` element active across visibility changes.

Verification:
- HTML, CSS, and JavaScript diagnostics reported no errors.
- Runtime checks passed at `360 × 640`, `640 × 360`, and `1440 × 900` with no document overflow.
- Confirmed the controls remain within the bottom-right viewport area and loudness/mute interactions update their accessible state.

### 2026-12-01 — Improvement I7 restored

Changed:
- Restored `js/app.js` looped audio setup for `assets/sprites/happy_birthday_8bit_drive.mp3`.
- Restored bottom-right pixel-style mute and loudness controls and their CSS.
- Restored autoplay fallback, keyboard behavior, and media visibility handling.

Verification:
- HTML, CSS, and JavaScript diagnostics passed with no errors.
- The existing MP3 asset and all control elements are present in the workspace.

### 2026-12-01 — Strict-browser music autoplay improved

Changed:
- Added muted media preroll so the browser may begin loading and playing the loop before the first gesture.
- Unmute and start playback on the first pointer, touch, or keyboard gesture.
- Kept the dedicated start button removed.

Verification:
- JavaScript diagnostics passed with no errors.
- The mute and loudness controls remained visible at `25` loudness and no overflow was introduced.
