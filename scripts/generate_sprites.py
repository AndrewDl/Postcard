import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "js/app.js"
OUT = ROOT / "assets/sprites"
OUT.mkdir(parents=True, exist_ok=True)
PALETTE = {
    ".": None, "K": "#2b2b3b", "W": "#ffffff", "L": "#d9b8ff",
    "D": "#a878e0", "M": "#ff6fb5", "N": "#ffb3da",
    "Y": "#ffe14d", "C": "#bfe6ff", "B": "#4fa3e0", "G": "#e6e9f2",
}

text = SOURCE.read_text()

def const_block(name):
    match = re.search(rf"const {name}\s*=\s*(\[.*?\]);", text, re.S)
    if not match:
        raise RuntimeError(f"Missing {name}")
    return match.group(1)

def frames(name):
    block = const_block(name)
    return re.findall(r"\[\s*((?:\s*\"[^\"]*\"[,]?\s*)+)\]", block, re.S)

def quote_rows(block):
    return re.findall(r'"([^"]*)"', block)

def expand(grid, pad_x=0, pad_y=0):
    source_h = len(grid)
    source_w = len(grid[0])
    draw_w = 64 - pad_x * 2
    draw_h = 64 - pad_y * 2
    result = [["." for _ in range(64)] for _ in range(64)]
    for y in range(draw_h):
        sy = min(source_h - 1, y * source_h // draw_h)
        for x in range(draw_w):
            sx = min(source_w - 1, x * source_w // draw_w)
            result[pad_y + y][pad_x + x] = grid[sy][sx]
    return ["".join(row) for row in result]

def write(name, grid):
    data = {"name": name, "size": {"width": 64, "height": 64}, "palette": PALETTE, "pixels": grid}
    (OUT / f"{name}.json").write_text(json.dumps(data, indent=2) + "\n")

pony_path = ROOT / "assets/sprites/PONY_FRAMES.txt"
pony_rows = [line.strip().strip('"').rstrip('",') for line in pony_path.read_text().splitlines()
             if line.strip().startswith('"')]
pony_frames = []
for i in range(3):
    frame_rows = pony_rows[i * 16:(i + 1) * 16]
    if len(frame_rows) == 16:
        pony_frames.append(expand(frame_rows, 8, 16))
(OUT / "PONY.json").write_text(json.dumps({
    "name": "PONY",
    "palette": PALETTE,
    "size": {"width": 64, "height": 64},
    "frames": pony_frames,
}, indent=2) + "\n")

small_stars = [
    ["..Y..", "..Y..", "YYYYY", "..Y..", "..Y.."],
    [".....", ".....", "..W..", ".....", "....."],
]
big_stars = [
    ["....Y....", "....Y....", "..YYYYY..", "YYYYYYYYY", "..YYYYY..", "....Y....", "....Y....", ".........", "........."],
    [".........", "....W....", "...WWW...", "..WWWWW..", "...WWW...", "....W....", ".........", ".........", "........."],
]
small_star_frames = list(small_stars)
big_star_frames = list(big_stars)
(OUT / "STAR_SMALL.json").write_text(json.dumps({
    "name": "STAR_SMALL", "palette": PALETTE, "size": {"width": 5, "height": 5}, "frames": small_star_frames,
}, indent=2) + "\n")
(OUT / "STAR_BIG.json").write_text(json.dumps({
    "name": "STAR_BIG", "palette": PALETTE, "size": {"width": 9, "height": 9}, "frames": big_star_frames,
}, indent=2) + "\n")

# Generate a separate new 64×64 pony from the detailed Stardust silhouette.
# Frames retain one identical body and move only pixels inside the wing mask.
pony_stardust_path = OUT / "pony_stardust.json"
if pony_stardust_path.exists():
    stardust = json.loads(pony_stardust_path.read_text())
    base = [list(row) for row in stardust["frames"][0]]

    def put(pixels, x, y, char):
        if 0 <= y < 64 and 0 <= x < 64:
            pixels[y][x] = char

    def clear_wing_mask(pixels):
        for y in range(4, 39):
            for x in range(12, 34):
                if pixels[y][x] in ("K", "C", "B"):
                    pixels[y][x] = "."

    frames = []
    wing_masks = [
        [(12, 22), (13, 20), (14, 18), (15, 16), (16, 14), (17, 12),
         (18, 10), (19, 8), (20, 7), (21, 6), (22, 8), (23, 10),
         (24, 12), (25, 14), (26, 16), (27, 18), (28, 20)],
        [(12, 25), (13, 23), (14, 21), (15, 19), (16, 17), (17, 15),
         (18, 13), (19, 12), (20, 14), (21, 16), (22, 18),
         (23, 20), (24, 22), (25, 24), (26, 26), (27, 28)],
        [(12, 29), (13, 27), (14, 25), (15, 24), (16, 23), (17, 22),
         (18, 21), (19, 20), (20, 22), (21, 24), (22, 26),
         (23, 28), (24, 30), (25, 32), (26, 34), (27, 36)],
    ]

    for anchor_points in wing_masks:
        pixels = [row[:] for row in base]
        clear_wing_mask(pixels)
        for cx, cy in anchor_points:
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    if abs(dx) + abs(dy) <= 3:
                        put(pixels, cx + dx, cy + dy, "C" if (dx + dy) % 3 else "B")
        for cx, cy in anchor_points:
            put(pixels, cx - 2, cy - 2, "K")
            put(pixels, cx + 2, cy + 2, "K")
        for y in range(64):
            for x in range(64):
                if not (12 <= x <= 34 and 4 <= y <= 39):
                    pixels[y][x] = base[y][x]
        frames.append(["".join(row) for row in pixels])

    (OUT / "PONY_NEW.json").write_text(json.dumps({
        "name": "PONY_NEW",
        "palette": PALETTE,
        "size": {"width": 64, "height": 64},
        "frames": frames,
    }, indent=2) + "\n")

print("Generated 64x64 JSON sprites")
