# Birthday Postcard

A full-screen retro pixel-art birthday postcard built with plain HTML, CSS, and vanilla JavaScript. It uses text-grid sprites and no framework or build step.

## Edit the postcard

Open `js/config.js` and change values inside `CONFIG`:

- `friendName`: the name shown in the title.
- `spawnTimeoutMs`: time between wish-cloud spawn attempts.
- `cloudMaxCountMobile` and `cloudMaxCountDesktop`: maximum cloud counts for narrow and wide viewports.
- `mobileBreakpointPx`: viewport width below which the mobile cloud limit applies.
- `cloudSpeedPxPerSec`: base leftward wish-cloud speed in pixels per second.
- `cloudSpeedMultiplierMin` and `cloudSpeedMultiplierMax`: random per-cloud speed multiplier range.
- `wishes`: one wish per string. Wishes repeat in order.
- `cloudSizePx` and `cloudFontPx`: cloud display sizing values.
- `defaultMusicLoudness`: initial background-music volume from `0` to `1`; defaults to `0.25`.

To remove wishes, set `wishes: []`. Empty clouds will continue to spawn.

Sprite artwork is stored as text grids in `assets/sprites/`. Runtime sprite constants are in `js/app.js` beneath `CONFIG` and `PALETTE`.

## Run locally

From the repository folder, run:

```sh
python3 -m http.server 4173
```

Then open `http://localhost:4173/`.

A static server is not required for every browser setup, but it matches GitHub Pages behavior more closely.

## GitHub Pages deployment

The repository deploys directly from the repository root through GitHub Actions:

1. Push changes to the `main` branch.
2. In GitHub, open **Settings > Pages**.
3. Set **Source** to **GitHub Actions**.
4. Open the **Actions** tab and wait for the deployment job.

The preserved workflow is `.github/workflows/deploy-pages.yml`. Runtime links use relative paths, so the postcard also works from a project subpath.

## Project files

- `index.html`: page markup
- `css/styles.css`: layout and wish-cloud styles
- `js/config.js`: owner-editable postcard configuration
- `js/app.js`: sprites, animation, and wish behavior
- `assets/sprites/`: text-grid sprite sources
- `IMPLEMENTATION_PLAN.md`: implementation authority
- `docs/requirements.md`: project requirements
