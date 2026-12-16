/**
 * Records a short ShelfPlay walkthrough (guest mode) with a visible, gliding cursor, in Full HD.
 *
 * Requires: Playwright >= 1.59 (page.screencast) + Chromium, ffmpeg on PATH.
 * Usage from a folder that can import `playwright`:
 *   LAB_ROOT="$PWD" node scripts/record-shelfplay-demo.mjs --lang=en
 *   LAB_ROOT="$PWD" node scripts/record-shelfplay-demo.mjs --lang=fr
 *
 * Guest mode keeps everything in the browser, so nothing is written to the real app.
 * The recording starts on the empty shelf: the landing page is only used to set the language.
 * Target length: about a minute. Keep waits short; every pause is on screen.
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const langArg = process.argv.find((arg) => arg.startsWith("--lang="))?.slice("--lang=".length);
const LANG = langArg === "en" || langArg === "fr" ? langArg : process.env.DEMO_LANG === "fr" ? "fr" : "en";
const ROOT = process.env.LAB_ROOT
  ? path.resolve(process.env.LAB_ROOT)
  : path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "tmp", `shelfplay-record-${LANG}`);
const PUBLIC = path.join(ROOT, "public", "projects");
const FINAL_MP4 = path.join(PUBLIC, `shelfplay-demo-${LANG}.mp4`);
const POSTER = path.join(PUBLIC, `shelfplay-demo-${LANG}-poster.jpg`);
const FPS = 60;
const URL = "https://shelfplay.ca/";
const WIDTH = 1920;
const HEIGHT = 1080;
const LOCALE = LANG === "en" ? "en-CA" : "fr-CA";

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PUBLIC, { recursive: true });

let lastX = 300;
let lastY = 260;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Installs (or re-installs after a page load) the fake cursor at the last known position. */
async function ensureCursor(page) {
  await page.addStyleTag({
    content: `
      html, body, button, a, input, select, textarea, [role="button"], [draggable] {
        cursor: none !important;
      }
      #demo-cursor {
        position: fixed;
        z-index: 2147483647;
        left: 0;
        top: 0;
        width: 48px;
        height: 48px;
        margin-left: -3px;
        margin-top: -3px;
        pointer-events: none;
        will-change: transform;
        transition: transform 90ms linear;
        filter: drop-shadow(0 1px 3px rgb(0 0 0 / 45%));
      }
    `,
  });
  await page.evaluate(
    ([x, y]) => {
      if (document.getElementById("demo-cursor")) return;
      const cursor = document.createElement("div");
      cursor.id = "demo-cursor";
      cursor.innerHTML = `
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M4 3.2L20.2 11.1L11.6 13.2L8.8 21.2L4 3.2Z" fill="#111827" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>
      `;
      document.documentElement.appendChild(cursor);
      const place = (px, py, down) => {
        cursor.style.transform = `translate(${px}px, ${py}px)${down ? " scale(0.86)" : ""}`;
      };
      for (const type of ["mousemove", "pointermove", "dragover", "drag"]) {
        document.addEventListener(
          type,
          (e) => {
            if (e.clientX || e.clientY) place(e.clientX, e.clientY, e.buttons > 0);
          },
          true,
        );
      }
      document.addEventListener("mousedown", (e) => place(e.clientX, e.clientY, true), true);
      document.addEventListener("mouseup", (e) => place(e.clientX, e.clientY, false), true);
      place(x, y, false);
    },
    [lastX, lastY],
  );
}

/** Visible, eased glide of the cursor to (x, y). The page sees every intermediate mouse position. */
async function glide(page, x, y, ms = 650) {
  const fromX = lastX;
  const fromY = lastY;
  const steps = Math.max(8, Math.round(ms / 38));
  for (let i = 1; i <= steps; i++) {
    const t = easeInOut(i / steps);
    await page.mouse.move(fromX + (x - fromX) * t, fromY + (y - fromY) * t);
    await sleep(14);
  }
  lastX = x;
  lastY = y;
}

async function pressAt(page, x, y, holdMs = 90) {
  await page.mouse.down();
  await sleep(holdMs);
  await page.mouse.up();
  lastX = x;
  lastY = y;
}

async function centerOf(locator) {
  await locator.waitFor({ state: "visible" });
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element has no bounding box");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Glide to an element, click it. */
async function clickEl(page, locator, glideMs = 600) {
  const { x, y } = await centerOf(locator);
  await glide(page, x, y, glideMs);
  await sleep(160);
  await pressAt(page, x, y);
}

/** A point on a game box that is really that box (not a neighbour stacked on top of it). */
async function hitPoint(locator) {
  return locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    for (const fy of [0.5, 0.35, 0.65, 0.25, 0.75, 0.15, 0.85]) {
      for (const fx of [0.5, 0.35, 0.65, 0.25, 0.75, 0.15, 0.85]) {
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        const top = document.elementFromPoint(x, y);
        if (top && (top === el || el.contains(top))) return { x, y };
      }
    }
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
}

/**
 * Smooth page scroll driven by real wheel events (the browser animates them). Optionally sweeps the
 * mouse left <-> right so the boxes react to the hover while the page moves.
 */
async function smoothScroll(page, toY, durationMs = 1200, sweep) {
  const fromY = await page.evaluate(() => window.scrollY);
  const distance = toY - fromY;
  if (Math.abs(distance) < 4) return;
  if (!sweep) await page.mouse.move(lastX, lastY);
  const frames = Math.max(12, Math.round(durationMs / 36));
  let sent = 0;
  for (let i = 1; i <= frames; i++) {
    const target = distance * easeInOut(i / frames);
    const delta = target - sent;
    sent = target;
    if (sweep) {
      const x = sweep.cx + Math.sin((i / frames) * Math.PI * sweep.waves) * sweep.amp;
      await page.mouse.move(x, sweep.y);
      lastX = x;
      lastY = sweep.y;
    }
    await page.mouse.wheel(0, delta);
    await sleep(10);
  }
  await sleep(250);
  const y = await page.evaluate(() => window.scrollY);
  if (Math.abs(y - toY) > 6) await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), toY);
}

/** Bring a box into a comfortable part of the viewport, only when it is not already there. */
async function revealBox(page, locator) {
  const top = await locator.evaluate((el) => el.getBoundingClientRect().top);
  if (top > 220 && top < HEIGHT - 200) return;
  const y = await locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return window.scrollY + r.top + r.height / 2 - window.innerHeight * 0.5;
  });
  await smoothScroll(page, Math.max(0, y), 800);
}

/** Scroll the content of the open game sheet with the wheel, then come back up. */
async function scrollSheet(page, totalPx = 1400, durationMs = 1900) {
  await glide(page, WIDTH * 0.8, HEIGHT * 0.6, 450);
  const frames = Math.round(durationMs / 36);
  let sent = 0;
  for (let i = 1; i <= frames; i++) {
    const target = totalPx * easeInOut(i / frames);
    await page.mouse.wheel(0, target - sent);
    sent = target;
    await sleep(10);
  }
  await sleep(350);
  for (let i = 1; i <= 14; i++) {
    await page.mouse.wheel(0, -(sent / 14));
    await sleep(10);
  }
  await sleep(250);
}

const game = (page, name) => page.locator(`button.item.game[aria-label="${name}"]`).first();

async function openBox(page, name) {
  const box = game(page, name);
  await box.waitFor({ state: "attached" });
  await revealBox(page, box);
  const p = await hitPoint(box);
  await glide(page, p.x, p.y, 700);
  await sleep(250);
  await pressAt(page, p.x, p.y);
  await page.locator("button.pullout-x").waitFor({ state: "visible" });
  await sleep(950);
}

async function closeBox(page) {
  await clickEl(page, page.locator("button.pullout-x").first(), 450);
  await page.locator("button.pullout-x").waitFor({ state: "hidden" }).catch(() => {});
  await sleep(350);
}

const browser = await chromium.launch({
  headless: true,
  // The full Chromium (new headless) with the Metal GPU path renders this 3D page much more smoothly.
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist", "--font-render-hinting=none"],
});

const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
  locale: LOCALE,
});

const page = await context.newPage();
page.setDefaultTimeout(45000);

// Setup, not recorded: set the language, enter guest mode.
console.log(`Recording ShelfPlay demo (${LANG}) from ${URL}`);
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByRole("heading", { level: 1 }).first().waitFor({ state: "visible" });
if (LANG === "fr") {
  // The toggle shows the language it switches TO (EN page -> "FR").
  await page.locator("button", { hasText: /^FR$/ }).first().click();
  await page.getByRole("heading", { level: 1, name: /bonne soirée/i }).waitFor({ state: "visible" });
}
await page.getByRole("button", { name: /Try it without an account|Essayer sans compte/i }).click();
await page.waitForURL(/\/shelf/);
const sampleBtn = page.getByRole("button", { name: /sample collection|collection d.exemple/i }).first();
await sampleBtn.waitFor({ state: "visible" });
await sleep(800);
await ensureCursor(page);
await page.mouse.move(lastX, lastY);

const t0 = Date.now();
let framesSeen = 0;
let lastMark = { at: t0, frames: 0 };
const mark = (label) => {
  const now = Date.now();
  const fps = ((framesSeen - lastMark.frames) / ((now - lastMark.at) / 1000)).toFixed(0);
  console.log(`  [${((now - t0) / 1000).toFixed(0)}s] ${label} (${fps} captured fps)`);
  lastMark = { at: now, frames: framesSeen };
};

// Frames are saved as JPEGs (quality 100) with their capture times, then encoded offline. Encoding while
// recording would back-pressure the capture and freeze the picture.
const FRAMES_DIR = path.join(OUT_DIR, "frames");
fs.mkdirSync(FRAMES_DIR, { recursive: true });
const frameTimes = [];
await page.screencast.start({
  size: { width: WIDTH, height: HEIGHT },
  quality: 100,
  onFrame: ({ data, timestamp }) => {
    framesSeen++;
    fs.writeFileSync(path.join(FRAMES_DIR, `${String(frameTimes.length).padStart(6, "0")}.jpg`), data);
    frameTimes.push(timestamp);
  },
});
await sleep(350);

// 1. Sample collection, then auto-place every game.
await clickEl(page, sampleBtn, 700);
await page.getByText(/74/).first().waitFor({ state: "visible" });
await sleep(500);
await clickEl(page, page.getByRole("button", { name: /Place these|Placer ces/i }).first(), 650);
await sleep(2700);
mark("placed");

// 2. A short scroll, the mouse sweeping left <-> right so the boxes react to the hover.
await smoothScroll(page, 380, 1300, { cx: WIDTH * 0.42, amp: 560, y: 640, waves: 2.5 });
await smoothScroll(page, 0, 900, { cx: WIDTH * 0.42, amp: 560, y: 560, waves: 1.5 });
mark("scroll");

// 3. Open three boxes (real box backs): zoom, then close.
await openBox(page, "Cascadia: Landmarks");
await closeBox(page);
await openBox(page, "Mind Map");
await closeBox(page);
await openBox(page, "UNO");
mark("boxes");

// 4. Game sheet from the UNO box, scroll through it.
await clickEl(page, page.locator("button.btn-primary", { hasText: /game sheet|fiche/i }).first(), 500);
await sleep(900);
await scrollSheet(page, 1400, 1900);
await page.keyboard.press("Escape");
await sleep(500);
if (await page.locator("button.pullout-x").isVisible().catch(() => false)) await closeBox(page);
await smoothScroll(page, 0, 700);
mark("sheet");

// 5. Take three games off the bookcase.
for (const name of ["Talisman", "Sheriff of Nottingham", "Stranger Things: Attack of the Mind Flayer"]) {
  await openBox(page, name);
  await clickEl(page, page.locator("button.pullout-remove").first(), 420);
  await page.locator("button.pullout-x").waitFor({ state: "hidden" }).catch(() => {});
  await sleep(450);
}
mark("remove");

// 6. Drag three games to a cell that has room (checked beforehand: these three moves fit).
await smoothScroll(page, 0, 500);
for (const [name, cellIndex] of [
  ["Hanabi", 0],
  ["Fight 5", 3],
  ["Dominoes", 7],
]) {
  const from = await hitPoint(game(page, name));
  await glide(page, from.x, from.y, 600);
  await sleep(150);
  await page.mouse.down();
  await sleep(150);
  await page.mouse.move(from.x + 24, from.y - 24, { steps: 5 });
  const cellBox = await page.locator(".cell").nth(cellIndex).boundingBox();
  const to = { x: cellBox.x + cellBox.width * 0.5, y: cellBox.y + cellBox.height * 0.6 };
  lastX = from.x + 24;
  lastY = from.y - 24;
  await glide(page, to.x, to.y, 800);
  await sleep(200);
  await page.mouse.up();
  await sleep(450);
  const stuck = await page.evaluate(
    (n) => {
      const el = [...document.querySelectorAll("button.item.game")].find((b) => b.getAttribute("aria-label") === n);
      return [...document.querySelectorAll(".cell")].indexOf(el?.closest(".cell"));
    },
    name,
  );
  if (stuck !== cellIndex) console.warn(`  ! ${name} did not land in cell ${cellIndex} (now ${stuck})`);
}
mark("drag");

// 7. Change how three games sit on the shelf (the buttons under "How it sits on the shelf").
for (const [name, index] of [
  ["Cascadia: Landmarks", 1],
  ["Champions!", 2],
  ["Fun Facts", 5],
]) {
  await openBox(page, name);
  await clickEl(page, page.locator("button.orient-btn").nth(index), 420);
  await sleep(350);
  await closeBox(page);
  await sleep(450);
}
mark("orient");

// 8. Shelf styles.
await smoothScroll(page, 0, 600);
await clickEl(page, page.getByRole("button", { name: /Classic oak|Chêne classique/i }).first(), 600);
await sleep(1100);
await clickEl(page, page.getByRole("button", { name: /Wall shelves|Étagères murales/i }).first(), 450);
await sleep(1100);
await clickEl(page, page.getByRole("button", { name: /^Cubes$/i }).first(), 450);
await sleep(900);
mark("styles");

// 9. Catalog.
await clickEl(page, page.getByRole("link", { name: /^(Games|Jeux)$/ }).first(), 600);
await page.waitForURL(/\/catalog/);
await ensureCursor(page);
await page.getByRole("button", { name: /Game sheet|Fiche du jeu/i }).first().waitFor({ state: "visible" });
await sleep(500);
await smoothScroll(page, 560, 1300, { cx: WIDTH * 0.5, amp: 420, y: 560, waves: 1.5 });
await smoothScroll(page, 0, 800);
mark("catalog");

// 10. Night mode, to close.
await clickEl(page, page.getByRole("button", { name: /dark mode|night mode|mode nuit|mode sombre/i }).first(), 700);
await sleep(1200);

await sleep(400);
await page.screencast.stop();
await context.close();
await browser.close();
if (frameTimes.length < 10) {
  console.error("No frames captured");
  process.exit(1);
}

// Frame list with real durations, then a constant-frame-rate encode.
const lines = [];
frameTimes.forEach((time, index) => {
  const next = frameTimes[index + 1];
  const seconds = next === undefined ? 0.6 : Math.max(0.001, (next - time) / 1000);
  lines.push(`file '${path.join(FRAMES_DIR, `${String(index).padStart(6, "0")}.jpg`)}'`, `duration ${seconds.toFixed(4)}`);
});
lines.push(`file '${path.join(FRAMES_DIR, `${String(frameTimes.length - 1).padStart(6, "0")}.jpg`)}'`);
const listFile = path.join(OUT_DIR, "frames.txt");
fs.writeFileSync(listFile, lines.join("\n"));
const encode = spawnSync(
  "ffmpeg",
  [
    "-y", "-loglevel", "error",
    "-f", "concat", "-safe", "0", "-i", listFile,
    "-vf", `fps=${FPS},format=yuv420p`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "22",
    "-movflags", "+faststart", "-an",
    FINAL_MP4,
  ],
  { encoding: "utf8" },
);
if (encode.status !== 0 || !fs.existsSync(FINAL_MP4)) {
  console.error(encode.stderr);
  process.exit(1);
}
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });

// Poster: the filled bookcase, shortly after the auto-placement.
const probe = spawnSync(
  "ffprobe",
  ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", FINAL_MP4],
  { encoding: "utf8" },
);
const duration = Number.parseFloat(probe.stdout);
const poster = spawnSync(
  "ffmpeg",
  ["-y", "-ss", String(Math.max(1, duration * 0.1).toFixed(1)), "-i", FINAL_MP4, "-frames:v", "1", "-update", "1", "-q:v", "2", POSTER],
  { encoding: "utf8" },
);
if (poster.status !== 0) {
  console.error(poster.stderr);
  process.exit(1);
}

const stats = fs.statSync(FINAL_MP4);
console.log(`Wrote ${FINAL_MP4} (${Math.round(stats.size / 1024)} KB, ${duration.toFixed(0)}s)`);
console.log(`Wrote ${POSTER}`);
