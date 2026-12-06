/**
 * Records a slow ReloQuay walkthrough with a visible cursor.
 *
 * Requires: Playwright + Chromium, ffmpeg on PATH.
 * Usage from a folder that can import `playwright`:
 *   LAB_ROOT="$PWD" node scripts/record-reloquay-demo.mjs --lang=fr
 *   LAB_ROOT="$PWD" node scripts/record-reloquay-demo.mjs --lang=en
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const langArg = process.argv.find((arg) => arg.startsWith("--lang="))?.slice("--lang=".length);
const LANG = langArg === "en" || langArg === "fr" ? langArg : process.env.DEMO_LANG === "en" ? "en" : "fr";
const ROOT = process.env.LAB_ROOT
  ? path.resolve(process.env.LAB_ROOT)
  : path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "tmp", `reloquay-record-${LANG}`);
const PUBLIC = path.join(ROOT, "public", "projects");
const FINAL_MP4 = path.join(PUBLIC, `reloquay-demo-${LANG}.mp4`);
const POSTER = path.join(PUBLIC, `reloquay-demo-${LANG}-poster.jpg`);
const URL =
  LANG === "en"
    ? "https://alwaysbeshels.github.io/ReloQuay/en/"
    : "https://alwaysbeshels.github.io/ReloQuay/fr/";
const WIDTH = 1440;
const HEIGHT = 900;
const LOCALE = LANG === "en" ? "en-CA" : "fr-CA";

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PUBLIC, { recursive: true });

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function installCursor(page) {
  await page.addStyleTag({
    content: `
      html, body, button, a, input, select, textarea, [role="button"] {
        cursor: none !important;
      }
      #demo-cursor {
        position: fixed;
        z-index: 2147483647;
        left: 0;
        top: 0;
        width: 24px;
        height: 24px;
        margin-left: -2px;
        margin-top: -2px;
        pointer-events: none;
        will-change: transform;
        filter: drop-shadow(0 1px 2px rgb(0 0 0 / 40%));
      }
      #demo-cursor.down {
        transform: scale(0.88);
      }
    `,
  });
  await page.evaluate(() => {
    document.getElementById("demo-cursor")?.remove();
    const cursor = document.createElement("div");
    cursor.id = "demo-cursor";
    cursor.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M4 3.2L20.2 11.1L11.6 13.2L8.8 21.2L4 3.2Z" fill="#111827" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>
    `;
    document.documentElement.appendChild(cursor);
    const place = (x, y, down) => {
      cursor.style.transform = `translate(${x}px, ${y}px)${down ? " scale(0.88)" : ""}`;
      cursor.classList.toggle("down", Boolean(down));
    };
    window.__moveDemoCursor = place;
    document.addEventListener(
      "mousemove",
      (event) => place(event.clientX, event.clientY, false),
      true,
    );
    document.addEventListener(
      "mousedown",
      (event) => place(event.clientX, event.clientY, true),
      true,
    );
    document.addEventListener(
      "mouseup",
      (event) => place(event.clientX, event.clientY, false),
      true,
    );
    place(160, 120, false);
  });
}

async function moveMouse(page, x, y, steps = 32) {
  await page.mouse.move(x, y, { steps });
  await sleep(40);
}

async function clickAt(page, x, y) {
  await moveMouse(page, x, y, 24);
  await sleep(180);
  await page.mouse.down();
  await sleep(100);
  await page.mouse.up();
  await sleep(350);
}

async function centerOf(page, locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element has no bounding box");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

async function smoothScroll(page, toY, durationMs = 2200) {
  const fromY = await page.evaluate(() => window.scrollY);
  const frames = Math.max(24, Math.round(durationMs / 40));
  for (let i = 1; i <= frames; i++) {
    const t = i / frames;
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const y = fromY + (toY - fromY) * eased;
    await page.evaluate((nextY) => window.scrollTo(0, nextY), y);
    await sleep(40);
  }
}

async function scrollIntoViewSlow(page, locator, durationMs = 1800) {
  await locator.waitFor({ state: "visible" });
  const y = await locator.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.top - window.innerHeight * 0.16;
  });
  await smoothScroll(page, Math.max(0, y), durationMs);
  await sleep(450);
}

const browser = await chromium.launch({
  headless: true,
  args: ["--font-render-hinting=none"],
});

const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
  locale: LOCALE,
  recordVideo: {
    dir: OUT_DIR,
    size: { width: WIDTH, height: HEIGHT },
  },
});

const page = await context.newPage();
page.setDefaultTimeout(45000);

console.log(`Recording ReloQuay demo (${LANG}) from ${URL}`);
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByText(/Trajets d['’]exemple|Example moves/i).first().waitFor({ state: "visible" });
await sleep(1000);
await installCursor(page);
await moveMouse(page, 200, 90, 18);
await sleep(700);

// Hover language, then brand
await moveMouse(page, WIDTH - 90, 48, 28);
await sleep(500);
await moveMouse(page, 210, 56, 30);
await sleep(600);

// Load Montreal → Dubai via the first "CHARGER CE TRAJET" control
const loadButtons = page.getByText(/CHARGER CE TRAJET|LOAD THIS MOVE/i);
await loadButtons.first().waitFor({ state: "visible" });
const load = await centerOf(page, loadButtons.first());
await moveMouse(page, load.x, load.y, 36);
await sleep(450);
await clickAt(page, load.x, load.y);

await page.getByText(/Montréal|Montreal/i).first().waitFor({ state: "visible" });
await page.getByText(/Dubaï|Dubai/i).first().waitFor({ state: "visible" });
await sleep(1600);

// Drift over origin / destination
await moveMouse(page, WIDTH * 0.28, HEIGHT * 0.58, 32);
await sleep(800);
await moveMouse(page, WIDTH * 0.72, HEIGHT * 0.58, 36);
await sleep(1000);

// Countdown
const countdown = page.getByRole("heading", { name: /Compte à rebours|Countdown/i });
await scrollIntoViewSlow(page, countdown, 2100);
const cd = await centerOf(page, countdown);
await moveMouse(page, cd.x + 40, cd.y + 90, 26);
await sleep(1000);

// Gross / net
const tax = page.getByRole("heading", { name: /Brut|Gross|net|impôt|tax/i }).first();
await scrollIntoViewSlow(page, tax, 2500);
const taxBox = await centerOf(page, tax);
await moveMouse(page, taxBox.x, taxBox.y + 150, 28);
await sleep(900);
await moveMouse(page, WIDTH * 0.32, taxBox.y + 240, 28);
await sleep(800);
await moveMouse(page, WIDTH * 0.68, taxBox.y + 240, 28);
await sleep(1100);

// Cost of living
const col = page.getByRole("heading", { name: /panier|basket|coût de la vie|cost of living/i }).first();
await scrollIntoViewSlow(page, col, 2500);
const colBox = await centerOf(page, col);
await moveMouse(page, colBox.x + 60, colBox.y + 170, 30);
await sleep(1300);

// Paperwork
const list = page.getByRole("heading", { name: /démarches|list shaped|paperwork|destination/i }).first();
await scrollIntoViewSlow(page, list, 2500);
const listBox = await centerOf(page, list);
await moveMouse(page, listBox.x, listBox.y + 130, 26);
await sleep(900);
await moveMouse(page, listBox.x + 20, listBox.y + 240, 24);
await sleep(1200);

// Back to top
await smoothScroll(page, 0, 3400);
await moveMouse(page, 260, 150, 28);
await sleep(1400);

await page.close();
await context.close();
await browser.close();
await sleep(500);

const webm = fs
  .readdirSync(OUT_DIR)
  .map((name) => path.join(OUT_DIR, name))
  .find((file) => file.endsWith(".webm"));

if (!webm || !fs.existsSync(webm)) {
  console.error("No recorded webm found in", OUT_DIR);
  process.exit(1);
}

const convert = spawnSync(
  "ffmpeg",
  [
    "-y",
    "-i",
    webm,
    "-vf",
    "fps=30,format=yuv420p",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "18",
    "-movflags",
    "+faststart",
    "-an",
    FINAL_MP4,
  ],
  { encoding: "utf8" },
);

if (convert.status !== 0) {
  console.error(convert.stderr);
  process.exit(1);
}

const poster = spawnSync(
  "ffmpeg",
  ["-y", "-ss", "00:00:08", "-i", FINAL_MP4, "-frames:v", "1", "-update", "1", "-q:v", "3", POSTER],
  { encoding: "utf8" },
);

if (poster.status !== 0) {
  console.error(poster.stderr);
  process.exit(1);
}

const stats = fs.statSync(FINAL_MP4);
console.log(`Wrote ${FINAL_MP4} (${Math.round(stats.size / 1024)} KB)`);
console.log(`Wrote ${POSTER}`);
