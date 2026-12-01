# Birthday Postcard: Implementation Plan

> This plan replaces the earlier draft and is aligned with the current project structure. Implement in order and stop at each **Done when** check.

## 1. Project summary

A retro pixel-art birthday postcard for a friend, hosted as a free static GitHub Pages site.

An original pixel pony remains centered on screen and gently flaps. It has a rainbow trail extending behind it. Each second, it spawns a decorative wish cloud from its tail position. Clouds drift outward in varied directions and are removed after they move beyond the screen boundaries. If wishes are empty, the pony and rainbow continue and spawn empty clouds.

## 2. Requirements

| ID | Requirement |
|----|-------------|
| F1 | Retro look with pixel art everywhere: canvas art, clouds, background, and `Press Start 2P` font |
| F2 | One responsive page; no scrollbars; support phone portrait, phone landscape, and desktop |
| F3 | Original pony remains centered and performs a gentle 3-frame wing animation |
| F4 | A rainbow trail follows the pony, with a tail/spawn anchor |
| F5 | Wishes live in an editable plain JavaScript array in `CONFIG` |
| F6 | Wishes are spawned one by one, in order, forever |
| F7 | Clouds drift in varied directions and are removed once fully outside the viewport |
| F8 | Spawning pauses while the document is hidden and has no catch-up burst when shown again |

## 3. Hard constraints

- Plain HTML, CSS, and vanilla JavaScript only.
- No framework, npm, bundler, build step, TypeScript, backend, or analytics.
- No image or audio assets. All artwork is code-defined.
- External resources: Google Font `Press Start 2P` only, with a monospace fallback.
- Pony is original and not a copy of a branded character.
- No `localStorage`, network requests, or `innerHTML`.
- Use relative paths throughout so GitHub Pages project-subpath URLs work.
- Keep owner-editable values in `CONFIG` near the top of `js/app.js`.
- Preserve the existing project structure and deployment files.

## 4. Current project structure

```text
/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── assets/
├── docs/
│   └── requirements.md
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
│       └── deploy-pages.yml
├── .nojekyll
├── 404.html
├── README.md
└── IMPLEMENTATION_PLAN.md
```

Use the existing filenames and directories. Do not create a second style or script structure.

## 5. Technical design

### 5.1 Page markup

`index.html` contains:

- A viewport meta tag.
- A `<link>` to the Google Font with the monospace fallback.
- A full-screen `<canvas id="scene">`.
- A `<div id="clouds" aria-hidden="true">` overlay.
- A title banner such as `HAPPY BIRTHDAY, <friendName>!`.
- Relative links to `./css/styles.css` and `./js/app.js`.

No scroll bars: `html`, `body`, and `#clouds` fill the viewport and body overflow is hidden.

### 5.2 Canvas and scaling

- The canvas CSS size is `100vw × 100dvh`, with `100vh` fallback.
- Use a low internal resolution derived from the viewport aspect ratio and scaled with CSS.
- Keep `ctx.imageSmoothingEnabled = false` and CSS `image-rendering: pixelated`.
- Recalculate canvas size on `resize` and `orientationchange`.
- Use `requestAnimationFrame` timestamps and clamp delta time to 50 ms.
- This implementation uses CSS and internal canvas coordinates; do not multiply art by browser device-pixel-ratio unless it improves rendering.

Recommended internal sizing:

- Maximum internal width: 320 px.
- Internal height: derive from the viewport aspect ratio, bounded between 180 and 320 px.
- Use integer coordinates throughout.

### 5.3 Responsive pony size

A 24 × 16 sprite scaled to roughly 1/5 of viewport height is sensible. This produces a displayed pony about 128 px tall on a 640 px viewport and 180 px tall on a 900 px viewport.

Recommended code limits:

- Sprite frame: 24 × 16 logical pixels.
- Pony displayed height: `clamp(112px, 20vh, 180px)`.
- Derived internal scale: round to an integer starting at 1 and never exceeding 8.
- Keep the pony horizontally and vertically centered, with a small title-safe offset below it.

All three wing frames use the same 24 × 16 dimensions.

### 5.4 Sprite palette and rendering

Define the original character in `js/app.js` as arrays of strings:

```js
const PALETTE = {
  K: "#2b2b3b",
  W: "#ffffff",
  L: "#d9b8ff",
  D: "#a878e0",
  M: "#ff6fb5",
  N: "#ffb3da",
  Y: "#ffe14d",
  C: "#bfe6ff",
  B: "#4fa3e0",
  G: "#e6e9f2",
};

const PONY_FRAMES = [
  [/* 24 × 16 string rows */],
  [/* 24 × 16 string rows */],
  [/* 24 × 16 string rows */],
];
```

A `drawSprite(ctx, sprite, x, y, scale)` helper draws one `fillRect` per non-`.` character. Map palette characters by `PALETTE[character]`. The pony has 3 wing frames cycling at approximately 120 ms.

### 5.5 Centered movement

The pony:

- Is centered horizontally: `x = (canvasWidth - ponyPixelWidth) / 2`.
- Uses a gentle sine bob: `y = baseY + sin(time * ponyBobFrequency) * ponyBobAmplitude`.
- Keeps `baseY` near 50% of the internal canvas height.
- Does not wrap horizontally.
- Remains readable below the title banner.

Time-based wing and position updates use delta time, not frame counts.

### 5.6 Rainbow trail

Maintain a history of recent tail-anchor positions and cap it at 48 samples.

Draw 6 horizontal bands: red, orange, yellow, green, blue, purple. Each is 2 internal pixels thick. The trail extends behind the centered pony toward the left side of the canvas. Coordinates are rounded to integers and travel with the pony bob. The tail anchor is also used as the cloud spawn point.

On resize, clear the history so the rainbow cannot contain stale coordinates.

### 5.7 Retro background

Draw a stepped sky with 4–6 horizontal bands rather than a smooth gradient.
- Static or slowly drifting pixel clouds in the distance.
- Sparse twinkling pixel stars.
- Keep the title over a semi-opaque pixel backdrop so it does not interfere with art.

Use a warm limited palette of roughly 8–12 colors.

### 5.8 Configuration

Place this shape exactly near the top of `js/app.js`:

```js
// ===== EDIT ME =====
const CONFIG = {
  friendName: "Friend's Name",
  spawnEveryMs: 1000,
  ponySpeedPxPerSec: 40,
  cloudSizePx: 112,
  cloudFontPx: 10,
  wishes: [
    "Happy Birthday!",
    "May all your bugs be minor",
    "Cake. So much cake.",
    "Stay awesome",
    "Another level unlocked",
  ],
};
// ===== END EDIT ME =====
```

Additional values such as pony bob amplitude and palette must remain constants unless owner customization is useful. `ponySpeedPxPerSec` may control subtle bob/trail motion while the pony remains centered, or may be used only for trail wing motion—do not create horizontal pony movement.

Rules:

- Every owner-changeable wish or timing value is in `CONFIG`.
- Wishes are strings and are inserted with `textContent`, never `innerHTML`.
- If `wishes` is empty, spawn empty clouds with no text and do not throw.
- All spawned elements have `pointer-events: none`.

### 5.9 Wish clouds

Lifecycle:

1. Spawn a cloud every `CONFIG.spawnEveryMs` while the page is visible.
2. Choose the next wish with `wishIndex = (wishIndex + 1) % wishes.length`.
3. If the array is empty, keep `wishIndex = 0` and create an empty cloud.
4. Create `<div class="cloud">` and set text only when there is a wish.
5. Spawn from the pony tail anchor, converted to screen coordinates.
6. Assign random drift parameters: varied positive/negative X velocity and positive/negative Y velocity.
7. Update cloud position using `requestAnimationFrame` and delta time.
8. Remove the cloud once it is fully beyond any viewport boundary.

Cloud visual style:

- CSS-only stepped silhouette using `clip-path: polygon(...)`, `box-shadow`, or both.
- White fill, dark 2 px stepped outline, black/dark text.
- `Press Start 2P`, base 10–12 px, with a CSS variable for 360 px screens.
- `max-width: min(70vw, 280px)` and `overflow-wrap: anywhere`.
- Optional gentle CSS/JS bob and opacity must not rely on a fixed lifetime.
- Cloud count should scale naturally; do not impose a fixed lifetime.

Cloud spawn timing:

- Spawn the first cloud immediately after initialization.
- Schedule subsequent clouds once per `CONFIG.spawnEveryMs`.
- New wishes repeat indefinitely in array order.

### 5.10 Reduced motion

Respect `prefers-reduced-motion: reduce`:

- Reduce pony bob amplitude and wing frequency.
- Reduce rainbow and cloud velocity.
- Keep the animation visible rather than removing it.
- Do not reduce spawn cadence unless explicitly configured later.

### 5.11 Visibility behavior

Listen to `visibilitychange`:

- When hidden, stop spawning and optionally pause timestamps.
- On visible, reset the next-spawn deadline so no backlog occurs.
- Continue flight and cloud rendering normally after return.

## 6. Implementation steps

### Step 1: Skeleton and scaling

- Replace starter markup in `index.html` with scene, clouds, title, and local relative links.
- Reset and size `css/styles.css` for the full screen.
- Replace starter behavior in `js/app.js` with `CONFIG`, palette placeholders, canvas setup, resize handling, and delta-time render loop.

**Done when:** full-screen solid canvas is visible, resize/orientation changes work, title is safe, and the console has no errors.

### Step 2: Retro background

- Add stepped sky bands.
- Add distant pixel clouds and sparse stars.
- Verify chunky rendering on phone and desktop.

**Done when:** phone and desktop backgrounds are pixelated and clearly retro.

### Step 3: Pony sprite and centered flight

- Add `PALETTE`, `PONY_FRAMES`, and `drawSprite`.
- Draw a recognizable original 24 × 16 pony in the center.
- Add 3 wing frames and a gentle sine bob.

**Done when:** pony remains centered, flaps, and stays clear of the title.

### Step 4: Rainbow trail

- Implement capped position history and tail anchor.
- Draw 6 banded trailing segments toward the left.

**Done when:** rainbow follows the pony bob, remains pixel-aligned, and resets cleanly after resize.

### Step 5: Wish clouds

- Implement immediate/parametrized spawning.
- Position clouds at the tail in screen coordinates.
- Drift clouds in random directions using delta time.
- Remove clouds when fully outside viewport boundaries.
- Implement visibility pause and empty-array behavior.

**Done when:** clouds appear every second in order, loop, drift away, and the Elements panel shows no stale cloud nodes after several minutes.

### Step 6: Title and polish

- Render `HAPPY BIRTHDAY, <friendName>!`.
- Tune pony size, font size, title backdrop, cloud velocity, and random spread.
- Respect reduced motion.

**Done when:** 360 × 640, 640 × 360, and 1440 × 900 look correct, with no overlap or horizontal overflow.

### Step 7: Documentation and deploy preparation

- Update `README.md` with editing and local-run instructions.
- Preserve `.nojekyll` and the Actions workflow.
- Verify relative asset paths.

**Done when:** a non-technical reader can edit one wish, commit, and redeploy.

## 7. GitHub Pages deployment

GitHub Pages is free for public repositories. The existing GitHub Actions workflow is the simplest method for this static site.

1. Create a public GitHub repository, for example `birthday-postcard`.
2. Push `main` containing the repository-root files.
3. Open **Settings → Pages**.
4. Set **Source** to **GitHub Actions**.
5. Keep `.github/workflows/deploy-pages.yml` unchanged.
6. Open the **Actions** tab and wait for the deployment job.
7. Share the generated Pages URL, normally `https://<username>.github.io/birthday-postcard/`.

No custom domain, server, credit card, package install, or build service is required.

Alternative manual Pages deployment is not needed unless Actions is disabled or unavailable.

## 8. Acceptance checklist

- [ ] Whole page uses pixel art and `Press Start 2P` (F1).
- [ ] Page is single-page, full-screen, and works at 360 × 640, 640 × 360, and 1440 × 900 (F2).
- [ ] Pony is original and centered with a recognizable 24 × 16 sprite (F3).
- [ ] Rainbow is present and follows the tail (F4).
- [ ] Wishes are editable in `CONFIG.wishes` (F5).
- [ ] Wishes spawn one at a time, in order, and loop (F6).
- [ ] Empty wishes produce empty clouds (F6/F8).
- [ ] Clouds drift in varied directions and disappear outside the viewport (F7).
- [ ] Cloud DOM nodes are removed and do not accumulate.
- [ ] Hidden tabs pause spawning and no burst occurs on return (F8).
- [ ] `prefers-reduced-motion: reduce` is respected.
- [ ] Console has no errors or warnings.
- [ ] No assets are image/audio files and no absolute runtime URLs are used.
