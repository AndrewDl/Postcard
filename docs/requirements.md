# Project Requirements

## Goal

Create a polished, maintainable single-page web application using HTML, CSS, and JavaScript.

## Technology

- Plain HTML5
- Plain CSS
- Vanilla JavaScript
- No framework or build step

## Structure

- `index.html`: page markup
- `css/styles.css`: global and component styles
- `js/app.js`: client-side behavior
- `assets/`: images, fonts, icons, and other static media
- `docs/requirements.md`: project requirements

## Quality Requirements

- Responsive layout for mobile and desktop
- Semantic, accessible markup
- Keyboard-friendly interactions
- Clear visible focus states
- Respect `prefers-reduced-motion`
- No external runtime dependencies

## Out of Scope

Unless requested later, do not add a backend, database, framework, bundler, or package manager.

## GitHub Pages Deployment

- Deploy directly from the repository root through GitHub Pages.
- Use relative asset paths so project URLs work at `https://<owner>.github.io/<repository>/`.
- Keep deployment static: no server-side runtime, framework, or build step.
- Preserve `.nojekyll` and provide a `404.html` for missing pages.

## Birthday Postcard Requirements

- Implement a full-screen retro pixel-art birthday postcard.
- Keep an original pony centered; it must flap and gently bob vertically.
- Draw a six-band rainbow trail toward the tail side.
- Spawn a wish cloud once per `CONFIG.spawnTimeoutMs` (default 5000 ms).
- Store wishes in `CONFIG.wishes`; show an empty cloud when the array is empty.
- Spawn the first cloud immediately, then continue one cloud at a time in array order.
- Position clouds at the pony tail and drift each cloud in a randomized direction.
- Remove each cloud as soon as it is fully beyond a viewport boundary.
- Pause spawning while the document is hidden and reset the spawn deadline on return.
- Respect `prefers-reduced-motion` without disabling the postcard.
- Support 360 × 640, 640 × 360, and 1440 × 900 viewport tests.

## Sprite Requirements

- Character and background artwork must be original and represented as text-grid arrays, with no image or audio assets.
- The implementation may generate and maintain sprite grids directly in the project-owned source files and JavaScript constants.
- Store project-owned sprite source files in `assets/sprites/` using these names:
  - `PONY_FRAMES.txt` — 3 arrays for a 24 × 16 pony, identical dimensions and only wing pixels differing.
  - `STAR_SMALL_FRAMES.txt` — 2 arrays for 5 × 5 star frames.
  - `STAR_BIG_FRAMES.txt` — 2 arrays for 9 × 9 star frames.
  - `CAKE.txt`, `BALLOON.txt`, and `HEART.txt` are optional extras.
- Sprite grids must use the palette and dimensions in `SPRITE_PROMPTS.md` and pass row-length validation.
- Pony frames must remain identical except for wing pixels, and the tail anchor must remain at approximately row 8, column 0.

## Improvement Requirements

### I1 — Right-to-left wish clouds

- Clouds must spawn outside or at the right edge of the viewport and travel slowly toward the left.
- They must not spawn from the pony tail; the pony tail remains reserved for the rainbow trail.
- Cloud wishes remain in `CONFIG.wishes` order and loop indefinitely.
- Clouds are removed as soon as they are fully beyond the left viewport boundary.
- Spawn a cloud every 5 seconds while the document is visible.
- Do not spawn a new cloud if 3 clouds are already visible on screen.
- The visibility pause rule applies: no spawning or catch-up burst while hidden; reset the spawn deadline when visible again.

### I2 — Three horizontal cloud spawn zones

- Divide the available postcard height into three vertical/horizontal areas:
  - Upper zone
  - Middle zone
  - Lower zone
- Each new cloud is assigned randomly or round-robin to one of the three zones.
- Its horizontal start position is the right edge plus a small off-screen padding.
- Its final vertical position must remain within the selected zone and must not overlap the title banner.
- Zone boundaries must adapt to portrait, landscape, and desktop viewports.
- A gentle vertical bob or fixed lane position is allowed, but horizontal travel must remain right-to-left.

### I3 — Pony entrance animation

- On initial page load, the pony begins wholly or substantially behind the left edge of the viewport.
- The pony moves smoothly from left to right toward the centered resting position.
- The pony remains centered and does not move horizontally after reaching its resting position.
- Use time-based animation and delta-time clamping during the entrance.
- Respect `prefers-reduced-motion`: use a short or instantly completed entrance while keeping the pony visible and gently animated.
- After the entrance, preserve the existing three-frame wing animation and gentle vertical bob.

### I4 — JSON sprite format

- Each runtime sprite source must be JSON rather than a JavaScript text-grid constant or text-grid array file.
- JSON sprite files belong in `assets/sprites/` and must use `*.json` names.
- Every sprite declares a pixel image representation and metadata.
- The JSON shape is:

```json
{
  "name": "PONY_FRAME_0",
  "size": { "width": 64, "height": 64 },
  "palette": { ".": null, "K": "#2b2b3b" },
  "pixels": ["row strings"]
}
```

- `name` must describe the sprite or frame uniquely.
- `size.width` and `size.height` must describe the logical pixel dimensions.
- `pixels` must contain exactly `size.height` rows, and every row must contain exactly `size.width` characters.
- Pony frames must remain dimensionally identical and differ only in wing pixels.
- Cloud and star JSON metadata must use their exact sprite names.
- Empty/transparent pixels use `.`.
- No sprite JSON may include image URLs or reference PNG, SVG, GIF, or WebP assets.

### I5 — Expanded sprite resolution

- Minimum pony frame size: 64 × 64 logical pixels.
- Minimum wish-cloud sprite size: 64 × 64 or 128 × 128 logical pixels.
- Minimum star sprite size: 64 × 64 logical pixels.
- Sprites may exceed the minimum where needed for detail, while retaining a pixel-art, integer-aligned appearance.
- Existing 24 × 16, 20 × 9, 36 × 14, 5 × 5, and 9 × 9 grids are draft/legacy sources and must not remain the runtime format.
- Runtime scaling must preserve sharp edges and use `ctx.imageSmoothingEnabled = false`.

### I6 — Acceptance updates

- Confirm clouds spawn at the right, move left, use all three zones, spawn once every 5 seconds, and never exceed 3 DOM/cloud nodes.
- Confirm wishes remain ordered and empty wishes produce empty clouds.
- Confirm the pony enters from behind the left edge and stops at the centered position.
- Confirm every sprite loads from JSON and every JSON row/column dimension passes validation.
- Re-run 360 × 640, 640 × 360, and 1440 × 900 viewport checks with no overflow.

### I7 — Background music and volume controls

- Play `assets/sprites/happy_birthday_8bit_drive.mp3` as looped background music.
- Use medium initial volume.
- Autoplay only where permitted; if blocked, start playback on the first pointer or keyboard gesture without adding a dedicated start button.
- Add mute and loudness controls in the bottom-right corner.
- Use pixel-style icons and controls consistent with the postcard palette.
- Keep controls keyboard accessible and outside the pony/cloud animation layers.
- Preserve playback state and looping when the document visibility changes.

### I8 — Cloud speed and responsive density

- Assign each wish cloud a random speed multiplier between configurable minimum and maximum values.
- Default speed multiplier range: `1.0` to `1.5`.
- Store the range in `js/config.js` as `cloudSpeedMultiplierMin` and `cloudSpeedMultiplierMax`.
- Store separate limits as `cloudMaxCountMobile` and `cloudMaxCountDesktop`.
- Mobile and desktop limits must adapt based on a configurable `mobileBreakpointPx` width.
- Implemented with `cloudSpeedMultiplierMin`, `cloudSpeedMultiplierMax`, `cloudMaxCountMobile`, `cloudMaxCountDesktop`, and `mobileBreakpointPx` in `js/config.js`.
- All clouds must continue traveling right-to-left.
- Speed variation must not alter wish order, spawn cadence, zone assignment, or the three-cloud safety limit outside the configured density.
