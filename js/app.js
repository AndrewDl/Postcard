const canvas = document.querySelector("#scene");
const ponyCanvas = document.querySelector("#pony-layer");
const title = document.querySelector("#birthday-title");
const ctx = canvas.getContext("2d", { alpha: false });
const ponyCtx = ponyCanvas.getContext("2d", { alpha: true });

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let reducedMotion = reducedMotionQuery.matches;
let canvasWidth = 320;
let canvasHeight = 180;
let lastTimestamp = performance.now();

const SKY_BANDS = [
  [0.00, "#d9b8ff"],
  [0.18, "#bfe6ff"],
  [0.38, "#e6e9f2"],
  [0.58, "#ffb3da"],
  [0.78, "#ffe14d"],
];

const STARS = [
  { x: 0.10, y: 0.10, phase: 0.2, type: "big" },
  { x: 0.18, y: 0.29, phase: 1.1, type: "small" },
  { x: 0.31, y: 0.14, phase: 2.4, type: "big" },
  { x: 0.42, y: 0.38, phase: 3.2, type: "small" },
  { x: 0.57, y: 0.22, phase: 4.1, type: "big" },
  { x: 0.68, y: 0.09, phase: 0.8, type: "small" },
  { x: 0.79, y: 0.43, phase: 2.0, type: "big" },
  { x: 0.91, y: 0.18, phase: 3.7, type: "small" },
  { x: 0.36, y: 0.52, phase: 5.0, type: "big" },
];

function resizeCanvas() {
  const aspectRatio = window.innerWidth / window.innerHeight;
  canvasWidth = Math.min(420, Math.max(240, Math.round(240 * aspectRatio)));
  canvasHeight = Math.round(canvasWidth / aspectRatio);
  canvasWidth = Math.max(240, Math.min(420, canvasWidth));
  canvasHeight = Math.max(180, Math.min(420, canvasHeight));

  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  ponyCanvas.width = canvasWidth;
  ponyCanvas.height = canvasHeight;
  ctx.imageSmoothingEnabled = false;
  ponyCtx.imageSmoothingEnabled = false;
  clearTailHistory();

  spriteDrawScale = Math.max(1, Math.min(8, Math.round(canvasWidth / 240)));
}

function drawSolidBackground() {
  ctx.fillStyle = "#bfe6ff";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

let postcardLaunched = false;

function render(timestamp) {
  const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
  lastTimestamp = timestamp;

  if (postcardLaunched) {
    updatePony(deltaSeconds, timestamp);
    addTailHistory();
    updateSpawning(timestamp);
    updateWishClouds(deltaSeconds);
  }

  drawRetroBackground(timestamp);
  ponyCtx.clearRect(0, 0, canvasWidth, canvasHeight);
  if (postcardLaunched) {
    drawRainbow(ponyCtx);
    drawPony(ponyCtx);
  }
  requestAnimationFrame(render);
}

function setTitle() {
  title.textContent = `HAPPY BIRTHDAY, ${CONFIG.friendName}!`;
}

function drawSteppedSky() {
  ctx.fillStyle = SKY_BANDS[0][1];
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  for (let index = 1; index < SKY_BANDS.length; index += 1) {
    const bandTop = Math.round(SKY_BANDS[index][0] * canvasHeight);
    const nextTop = index + 1 < SKY_BANDS.length
      ? Math.round(SKY_BANDS[index + 1][0] * canvasHeight)
      : canvasHeight;
    ctx.fillStyle = SKY_BANDS[index][1];
    ctx.fillRect(0, bandTop, canvasWidth, nextTop - bandTop);

    if (bandTop < canvasHeight) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      for (let x = (index % 2) * 8; x < canvasWidth; x += 16) {
        const stepWidth = 8;
        ctx.fillRect(x, bandTop, stepWidth, 2);
      }
    }
  }
}

function drawSprite(ctx, sprite, x, y, scale) {
  const pixels = sprite.pixels;
  for (let row = 0; row < pixels.length; row += 1) {
    for (let column = 0; column < pixels[row].length; column += 1) {
      const character = pixels[row][column];
      if (character === ".") continue;
      ctx.fillStyle = PALETTE[character];
      ctx.fillRect(
        Math.round(x + column * scale),
        Math.round(y + row * scale),
        scale,
        scale,
      );
    }
  }
}

function drawStar(star, timestamp) {
  const twinkle = reducedMotion
    ? 0
    : Math.floor((timestamp * 0.0018 + star.phase) % 2);
  const isSmall = star.type === "small";
  const sprite = isSmall
    ? STAR_SMALL_FRAMES[twinkle]
    : STAR_BIG_FRAMES[twinkle];
  const x = Math.round(star.x * canvasWidth - sprite.size.width * spriteDrawScale / 2);
  const y = Math.round(star.y * canvasHeight - sprite.size.height * spriteDrawScale / 2);

  drawSprite(ctx, sprite, x, y, spriteDrawScale);
}

function drawRetroBackground(timestamp) {
  drawSteppedSky();
  STARS.forEach((star) => drawStar(star, timestamp));
}

let ponyFrameIndex = 0;
let ponyFrameElapsedMs = 0;
let ponyX = 0;
let ponyY = 0;
let ponyScale = 1;
let spriteDrawScale = 1;
let ponyEntranceElapsedMs = 0;
let ponyEntranceComplete = false;

function updatePony(deltaSeconds, timestamp) {
  const wingIntervalMs = reducedMotion ? 220 : 120;
  ponyFrameElapsedMs += deltaSeconds * 1000;
  if (ponyFrameElapsedMs >= wingIntervalMs) {
    ponyFrameElapsedMs %= wingIntervalMs;
    ponyFrameIndex = (ponyFrameIndex + 1) % PONY_FRAMES.length;
  }

  ponyScale = spriteDrawScale;

  const ponyWidth = PONY_FRAMES[0].size.width * ponyScale;
  const ponyHeight = PONY_FRAMES[0].size.height * ponyScale;
  const restingX = Math.round((canvasWidth - ponyWidth) / 2);

  if (!ponyEntranceComplete) {
    ponyEntranceElapsedMs += deltaSeconds * 1000;
    const entranceDurationMs = reducedMotion ? 350 : 1800;
    const entranceProgress = Math.min(1, ponyEntranceElapsedMs / entranceDurationMs);
    const easedProgress = 1 - Math.pow(1 - entranceProgress, 3);
    ponyX = Math.round(-ponyWidth + (restingX + ponyWidth) * easedProgress);
    if (entranceProgress >= 1) ponyEntranceComplete = true;
  } else {
    ponyX = restingX;
  }

  const amplitude = reducedMotion ? ponyScale * 1 : ponyScale * 2;
  const bobFrequency = reducedMotion ? 1.4 : 2.1;
  const titleSafeOffset = Math.max(0, Math.round(canvasHeight * 0.08));
  const baseY = Math.round(canvasHeight * 0.50 - ponyHeight / 2 + titleSafeOffset);
  ponyY = Math.round(baseY + Math.sin(timestamp * 0.001 * bobFrequency) * amplitude);
}

function getPonyTailAnchor() {
  return {
    x: Math.round(ponyX + PONY_FRAMES[0].size.width * ponyScale / 2),
    y: Math.round(ponyY + PONY_FRAMES[0].size.height * ponyScale / 2),
  };
}

function drawPony(targetCtx) {
  drawSprite(targetCtx, PONY_FRAMES[ponyFrameIndex], ponyX, ponyY, ponyScale);
}

function drawRainbow(targetCtx) {
  if (tailHistory.length < 2) return;

  const bandHeight = 2;
  RAINBOW_BANDS.forEach((color, bandIndex) => {
    targetCtx.fillStyle = color;

    for (let historyIndex = 1; historyIndex < tailHistory.length; historyIndex += 1) {
      const point = tailHistory[historyIndex];
      const previous = tailHistory[historyIndex - 1];
      const trailOffset = bandIndex * bandHeight - 5;
      const ageOffset = (tailHistory.length - historyIndex) * 5;
      const previousAgeOffset = (tailHistory.length - (historyIndex - 1)) * 5;
      const x = Math.round(point.x - ageOffset);
      const y = Math.round(point.y + trailOffset);
      const previousX = Math.round(previous.x - previousAgeOffset);
      const previousY = Math.round(previous.y + trailOffset);

      targetCtx.fillRect(Math.min(x, previousX), y, Math.max(2, Math.abs(previousX - x)), bandHeight);
      targetCtx.fillRect(previousX, previousY, 3, bandHeight);
    }
  });
}

const RAINBOW_BANDS = [
  "#ff6f91",
  "#ffb45c",
  "#ffe14d",
  "#55b9b3",
  "#4fa3e0",
  "#a878e0",
];

const tailHistory = [];
const TAIL_HISTORY_LIMIT = 240;

function addTailHistory() {
  const tail = getPonyTailAnchor();
  tailHistory.push({ x: tail.x, y: tail.y });
  if (tailHistory.length > TAIL_HISTORY_LIMIT) {
    tailHistory.shift();
  }
}

function clearTailHistory() {
  tailHistory.length = 0;
}

const cloudsLayer = document.querySelector("#clouds");
let wishIndex = 0;
let cloudZoneIndex = 0;
let nextSpawnAt = 0;
let spawnInitialized = false;

function getCloudZoneBounds(zoneIndex) {
  const titleRect = title.getBoundingClientRect();
  const availableTop = Math.max(72, titleRect.bottom + 16);
  const availableBottom = Math.max(availableTop + 60, window.innerHeight - 16);
  const availableHeight = availableBottom - availableTop;
  const zoneHeight = availableHeight / 3;

  return {
    top: availableTop + zoneIndex * zoneHeight,
    bottom: availableTop + (zoneIndex + 1) * zoneHeight,
  };
}

function getCloudMaxCount() {
  const breakpoint = Number(CONFIG.mobileBreakpointPx) || 700;
  const mobileCount = Math.max(0, Number(CONFIG.cloudMaxCountMobile) || 0);
  const desktopCount = Math.max(0, Number(CONFIG.cloudMaxCountDesktop) || 0);
  return window.innerWidth < breakpoint ? mobileCount : desktopCount;
}

function getCloudSpeedMultiplier() {
  const minimum = Number(CONFIG.cloudSpeedMultiplierMin);
  const maximum = Number(CONFIG.cloudSpeedMultiplierMax);
  const safeMinimum = Number.isFinite(minimum) ? minimum : 1;
  const safeMaximum = Number.isFinite(maximum) ? maximum : Math.max(1, safeMinimum);
  const lower = Math.min(safeMinimum, safeMaximum);
  const upper = Math.max(safeMinimum, safeMaximum);
  return lower + Math.random() * (upper - lower);
}

function spawnWishCloud(timestamp) {
  if (cloudsLayer.children.length >= getCloudMaxCount()) return;

  const wish = CONFIG.wishes.length > 0
    ? CONFIG.wishes[wishIndex % CONFIG.wishes.length]
    : "";

  if (CONFIG.wishes.length > 0) {
    wishIndex = (wishIndex + 1) % CONFIG.wishes.length;
  }

  const cloud = document.createElement("div");
  cloud.className = "cloud";
  cloud.style.pointerEvents = "none";
  if (wish) {
    cloud.textContent = wish;
  }

  const padding = 24;
  const screenX = window.innerWidth + padding;
  const zoneIndex = cloudZoneIndex % 3;
  cloudZoneIndex = (cloudZoneIndex + 1) % 3;
  const zone = getCloudZoneBounds(zoneIndex);
  const spawnY = zone.top + 24 + Math.random() * Math.max(1, zone.bottom - zone.top - 48);

  const speedFactor = reducedMotion ? 0.55 : 1;
  const velocityX = -CONFIG.cloudSpeedPxPerSec * getCloudSpeedMultiplier() * speedFactor;
  const velocityY = 0;

  cloud.style.left = "0px";
  cloud.style.top = "0px";
  cloudsLayer.appendChild(cloud);

  const state = {
    element: cloud,
    x: screenX,
    y: spawnY,
    vx: velocityX,
    vy: velocityY,
  };
  cloud._flightState = state;
}

function updateWishClouds(deltaSeconds) {
  const clouds = Array.from(cloudsLayer.children);
  for (const cloud of clouds) {
    const state = cloud._flightState;
    if (!state) continue;

    state.x += state.vx * deltaSeconds;
    state.y += state.vy * deltaSeconds;

    cloud.style.transform = `translate(${state.x}px, ${state.y}px) translate(-50%, -50%)`;

    const rect = cloud.getBoundingClientRect();
    if (rect.right < 0) {
      cloud.remove();
    }
  }
}

function updateSpawning(timestamp) {
  if (document.hidden) return;

  if (!spawnInitialized) {
    spawnWishCloud(timestamp);
    spawnInitialized = true;
    nextSpawnAt = timestamp + CONFIG.spawnTimeoutMs;
    return;
  }

  if (timestamp >= nextSpawnAt) {
    spawnWishCloud(timestamp);
    nextSpawnAt = timestamp + CONFIG.spawnTimeoutMs;
  }
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && postcardLaunched) {
    nextSpawnAt = performance.now() + CONFIG.spawnTimeoutMs;
  }
});

const launchOverlay = document.querySelector(".postcard-launch");
const launchButton = document.querySelector("#launch-postcard");

launchButton.addEventListener("click", () => {
  launchOverlay.hidden = true;
  title.hidden = false;
  postcardLaunched = true;
  ponyEntranceElapsedMs = 0;
  ponyEntranceComplete = false;
  spawnInitialized = false;
  nextSpawnAt = performance.now() + CONFIG.spawnTimeoutMs;
  music.muted = false;
  music.volume = userMuted ? 0 : lastMusicVolume;
  startMusic();
  launchButton.blur();
});

// The postcard and music begin only from the PUSH ME button.

let PALETTE = {};
let PONY_FRAMES = [];
let STAR_SMALL_FRAMES = [];
let STAR_BIG_FRAMES = [];

async function loadJsonSpriteDto(filename) {
  const response = await fetch(`./assets/sprites/${filename}`);
  if (!response.ok) throw new Error(`Unable to load sprite DTO: ${filename}`);

  const dto = await response.json();
  if (!dto.size || !Number.isInteger(dto.size.width)
    || !Number.isInteger(dto.size.height)
    || dto.size.width < 1 || dto.size.height < 1) {
    throw new Error(`Invalid sprite DTO size: ${filename}`);
  }
  if (!dto.palette || !Array.isArray(dto.frames) || dto.frames.length < 1) {
    throw new Error(`Invalid sprite DTO: ${filename}`);
  }

  return dto.frames.map((pixels, frameIndex) => {
    if (!Array.isArray(pixels)
      || pixels.length !== dto.size.height
      || pixels.some((row) => typeof row !== "string"
        || row.length !== dto.size.width)) {
      throw new Error(`Invalid frame in sprite DTO: ${filename}`);
    }
    return { name: `${dto.name}_FRAME_${frameIndex}`, size: dto.size, palette: dto.palette, pixels };
  });
}

async function loadSprites() {
  const [ponyFrames, starSmallFrames, starBigFrames] = await Promise.all([
    loadJsonSpriteDto("PONY.json"),
    loadJsonSpriteDto("STAR_SMALL.json"),
    loadJsonSpriteDto("STAR_BIG.json"),
  ]);

  PONY_FRAMES = ponyFrames;
  STAR_SMALL_FRAMES = starSmallFrames;
  STAR_BIG_FRAMES = starBigFrames;
  PALETTE = PONY_FRAMES[0].palette;
}

setTitle();
loadSprites()
  .then(() => {
    resizeCanvas();
    requestAnimationFrame(render);
  })
  .catch((error) => console.error(error));

const music = new Audio("./assets/sprites/happy_birthday_8bit_drive.mp3");
music.loop = true;
music.preload = "auto";
music.muted = true;

const musicMuteButton = document.querySelector("#music-mute");
const musicVolumeInput = document.querySelector("#music-volume");
const configuredDefaultLoudness = Number(CONFIG.defaultMusicLoudness);
const defaultMusicLoudness = Number.isFinite(configuredDefaultLoudness)
  ? Math.max(0, Math.min(1, configuredDefaultLoudness))
  : 0.25;

music.volume = defaultMusicLoudness;
musicVolumeInput.value = String(Math.round(defaultMusicLoudness * 100));

let musicMuted = false;
let userMuted = false;
let lastMusicVolume = defaultMusicLoudness;
let gestureUnlocked = false;

async function startMusic() {
  try {
    await music.play();
  } catch (_error) {
    // Browsers may block playback until a supported user gesture.
  }
}

function unlockMusicAfterGesture() {
  gestureUnlocked = true;
  if (!userMuted) {
    music.muted = false;
    music.volume = lastMusicVolume;
  }
  startMusic();
}

musicMuteButton.addEventListener("click", () => {
  unlockMusicAfterGesture();
  userMuted = !userMuted;
  musicMuted = userMuted;

  if (userMuted) {
    lastMusicVolume = music.volume > 0 ? music.volume : lastMusicVolume;
    music.volume = 0;
    musicMuteButton.textContent = "Unmute";
  } else {
    music.muted = false;
    music.volume = lastMusicVolume || defaultMusicLoudness;
    musicVolumeInput.value = String(Math.round(music.volume * 100));
    musicMuteButton.textContent = "Mute";
  }

  musicMuteButton.setAttribute("aria-pressed", String(userMuted));
});

musicVolumeInput.addEventListener("input", () => {
  const volume = Number(musicVolumeInput.value) / 100;
  userMuted = false;
  musicMuted = false;
  gestureUnlocked = true;
  music.muted = false;
  musicMuteButton.setAttribute("aria-pressed", "false");
  musicMuteButton.textContent = "Mute";
  lastMusicVolume = volume;
  music.volume = volume;
  startMusic();
});
