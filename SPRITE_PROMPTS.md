# Sprite Generation Prompts (for ChatGPT)

Companion to `IMPLEMENTATION_PLAN.md`. The birthday postcard has no image or audio assets. Character and background artwork are maintained as text-grid files and translated into JavaScript constants. Text-grid artwork may be generated and validated as part of implementation.

Do not paste generated grid files directly into an HTML or CSS image field. Store each result under `assets/sprites/` using the exact filename listed below.

## Project rules

- Runtime artwork: text-grid arrays only; no PNG, SVG, GIF, WebP, or other image assets.
- Pony: original, faces right, tail on the left, 24 columns × 16 rows per frame, 3 frames.
- The pony tail attachment anchor is row 8, column 0. Both the rainbow trail and wish-cloud spawner connect here.
- Every pony frame has exactly identical dimensions. Wing pixels may differ between frames; the body, head, mane, tail, legs, and horn must not move.
- The website scales the 24 × 16 logical pony to about one-fifth of the viewport height, while staying between roughly 112 and 180 CSS pixels tall.
- The canvas is a low-resolution, non-antialiased render surface; use pixel-aligned integer coordinates and `ctx.imageSmoothingEnabled = false`.
- Preserve the exact shared palette below. The agent must not recolor or redraw validated project grid pixels.

## Expected files

| File | Sprite/frames | Required |
|------|----------------|----------|
| `assets/sprites/PONY_FRAMES.txt` | 3 × 24 × 16 pony frames | Yes |
| `assets/sprites/STAR_SMALL_FRAMES.txt` | 2 × 5 × 5 twinkle frames | Yes |
| `assets/sprites/STAR_BIG_FRAMES.txt` | 2 × 9 × 9 twinkle frames | Yes |
| `assets/sprites/CAKE.txt` | 16 × 16 cake | Optional |
| `assets/sprites/BALLOON.txt` | 12 × 18 balloon | Optional |
| `assets/sprites/HEART.txt` | 9 × 8 heart | Optional |

## Shared palette

Use exactly these characters and colors:

| Char | Meaning | Hex |
|------|---------|-----|
| `.` | transparent | none |
| `K` | dark outline / eye | `#2b2b3b` |
| `W` | white | `#ffffff` |
| `L` | light lavender | `#d9b8ff` |
| `D` | darker lavender | `#a878e0` |
| `M` | hot pink | `#ff6fb5` |
| `N` | light pink | `#ffb3da` |
| `Y` | yellow | `#ffe14d` |
| `C` | light blue | `#bfe6ff` |
| `B` | blue | `#4fa3e0` |
| `G` | light grey | `#e6e9f2` |

Matching JavaScript palette:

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
```

## Prompt 0: Setup

Paste this first in a new ChatGPT chat:

```text
You are a pixel artist producing TEXT-GRID sprites for a plain HTML/CSS/vanilla JavaScript birthday postcard.

Output rules:
1. Return JavaScript const syntax only inside one fenced code block.
2. Do not add descriptions or markdown outside the code block.
3. Each array row is a string. Every row in every frame must have the exact width requested.
4. Use only this character palette:
   . transparent
   K #2b2b3b
   W #ffffff
   L #d9b8ff
   D #a878e0
   M #ff6fb5
   N #ffb3da
   Y #ffe14d
   C #bfe6ff
   B #4fa3e0
   G #e6e9f2
5. Use a single-pixel K outline only where it improves readability.
6. Chunky retro pixel style, no antialiasing, gradients, outside-palette colors, or image generation.
7. Before returning output, verify every row length and every frame count.
8. The result will be saved as text-grid source in assets/sprites/ and translated into js/app.js constants.

Reply "ready" if you understand.
```

## Prompt 1: Pony frames

Save the result as `assets/sprites/PONY_FRAMES.txt`.

```text
Create an ORIGINAL cute flying pony for PONY_FRAMES.

Exact requirements:
- 3 animation frames.
- Every frame is exactly 16 strings long and every string is exactly 24 characters wide.
- The pony faces right. Its tail is on the left.
- The tail is connected at approximately row 8, column 0; keep pixels at or near the left edge for the trail anchor.
- Use light lavender L body, darker lavender D shading, hot-pink M mane/tail, light-pink N highlights, yellow Y horn, blue C/B wing, and dark K outline/eye.
- Use a simple flying silhouette with tucked or slightly rearward legs.
- Frame 0: wing raised high.
- Frame 1: wing at middle height.
- Frame 2: wing lowered.
- The 3 frames must differ only in wing pixels. The body, head, horn, mane, tail, eye, and legs must remain at the exact same row and column in all frames.

Output:
const PONY_FRAMES = [
  ["16 rows..."],
  ["16 rows..."],
  ["16 rows..."]
];

After the code block, print this exact validation line:
PONY_FRAMES: 3 frames, 16 rows, 24 columns
```

Do not accept the result unless 3 frames each contain 16 rows and each row contains exactly 24 characters.

## Prompt 3: Twinkling stars

Save the results as `assets/sprites/STAR_SMALL_FRAMES.txt` and `assets/sprites/STAR_BIG_FRAMES.txt`.

```text
Create the following twinkle frame arrays using only Y, W, and .

STAR_SMALL_FRAMES:
- Exactly 2 frames.
- Every frame is exactly 5 rows × 5 columns.
- Frame 0: plus-shaped sparkle with 1-pixel arms.
- Frame 1: a single dot at the center.

STAR_BIG_FRAMES:
- Exactly 2 frames.
- Every frame is exactly 9 rows × 9 columns.
- Frame 0: 4-point star with long arms.
- Frame 1: smaller 4-point star.

Output:
const STAR_SMALL_FRAMES = [ frame0, frame1 ];
const STAR_BIG_FRAMES = [ frame0, frame1 ];

After the code block, print:
STAR_SMALL_FRAMES: 2 frames, 5 rows, 5 columns
STAR_BIG_FRAMES: 2 frames, 9 rows, 9 columns
```

## Prompt 4: Optional birthday extras

Generate only if the owner explicitly requests them.

Save optional output as:
- `assets/sprites/CAKE.txt`
- `assets/sprites/BALLOON.txt`
- `assets/sprites/HEART.txt`

```text
Create these optional birthday extras using only the shared palette.

- CAKE: exactly 16 rows × 16 columns. Birthday cake, lit Y flame, M/N frosting, W base, K outline.
- BALLOON: exactly 18 rows × 12 columns. Round M balloon, N highlight, K outline, and thin string.
- HEART: exactly 8 rows × 9 columns. Pink M/N heart with a K outline.

Output:
const CAKE = ["16 rows..."];
const BALLOON = ["18 rows..."];
const HEART = ["8 rows..."];

After the code block, print:
CAKE: 16 rows, 16 columns
BALLOON: 18 rows, 12 columns
HEART: 8 rows, 9 columns
```

## Validation before use

A project agent must verify each source file by checking:

- The file is text, not a PNG or another image format.
- The const name matches the filename.
- Every row has the exact width above.
- Every frame exists in the count above.
- Only allowed characters appear; `.` is the only transparent character.
- For the pony, all 3 arrays have identical non-wing pixels and only wing pixels differ.
- The pony tail attachment is around row 8, column 0.

Do not alter validated project grid pixels. Copy the validated grid into `js/app.js`, below `CONFIG` and `PALETTE`, using only the exact const names above.

## Fix-it prompts

### Wrong dimensions or row lengths

```text
The sprite dimensions are wrong. Recount and return exact dimensions: PONY is 3 frames × 16 rows × 24 columns; STAR_SMALL is 2 frames × 5 × 5; STAR_BIG is 2 frames × 9 × 9. Do not change the design to hide the mismatch.
```

### Pony frames jitter

```text
The pony frames jitter. Rebuild frame 1 and frame 2 by copying frame 0 exactly, then change only C/B wing pixels. The 24 × 16 dimensions and all body, mane, tail, leg, horn, eye, and tail-anchor pixels must remain identical.
```

### Wrong sprite style or characters

```text
Replace every character outside the shared palette with the nearest approved character: . K W L D M N Y C B G. Keep dimensions exact and do not add anti-aliasing or new shades.
```

### Messy silhouette

```text
Simplify the design for a 24 × 16 grid. Increase the head and horn readability, keep a clear 1-pixel K silhouette, use fewer shading pixels, and preserve the exact frame dimensions and tail-anchor requirement.
```

## Project sprite source checklist

Create and validate all required text-grid files in `assets/sprites/`:

- [ ] `PONY_FRAMES.txt`
- [ ] `STAR_SMALL_FRAMES.txt`
- [ ] `STAR_BIG_FRAMES.txt`

Optional:

- [ ] `CAKE.txt`
- [ ] `BALLOON.txt`
- [ ] `HEART.txt`
