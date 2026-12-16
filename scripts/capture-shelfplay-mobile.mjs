/**
 * Captures phone screenshots of ShelfPlay (guest mode, sample collection) for the project page.
 *
 * Usage from a folder that can import `playwright`:
 *   LAB_ROOT="$PWD" node scripts/capture-shelfplay-mobile.mjs
 *
 * Writes public/projects/shelfplay-{shelf,box,sheet,games}-mobile-{en,fr}.jpeg
 */
import { chromium, devices } from "playwright";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.env.LAB_ROOT ? path.resolve(process.env.LAB_ROOT) : path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public", "projects");
fs.mkdirSync(PUBLIC, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const browser = await chromium.launch({
  headless: true,
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"],
});

for (const lang of ["en", "fr"]) {
  const context = await browser.newContext({
    ...devices["iPhone 14"],
    locale: lang === "en" ? "en-CA" : "fr-CA",
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(45000);
  const shot = (name) =>
    page.screenshot({ path: path.join(PUBLIC, `shelfplay-${name}-mobile-${lang}.jpeg`), type: "jpeg", quality: 86 });

  await page.goto("https://shelfplay.ca/", { waitUntil: "networkidle" });
  await page.getByRole("heading", { level: 1 }).first().waitFor({ state: "visible" });
  if (lang === "fr") {
    await page.locator("button", { hasText: /^FR$/ }).first().click();
    await page.getByRole("heading", { level: 1, name: /bonne soirée/i }).waitFor({ state: "visible" });
  }
  await page.getByRole("button", { name: /Try it without an account|Essayer sans compte/i }).click();
  await page.waitForURL(/\/shelf/);
  await page.getByRole("button", { name: /sample collection|collection d.exemple/i }).first().click();
  await page.getByText(/74/).first().waitFor({ state: "visible" });
  await sleep(800);
  await page.getByRole("button", { name: /Place these|Placer ces/i }).first().click();
  await sleep(4500);
  // 1. The shelf, scrolled so the bookcase fills the screen.
  await page.evaluate(() => {
    const top = document.querySelector(".case")?.getBoundingClientRect().top ?? 0;
    window.scrollTo(0, window.scrollY + top - 96);
  });
  await sleep(900);
  await shot("shelf");

  // 2. A box opened on the shelf page.
  const box = page.locator('button.item.game[aria-label="Cascadia: Landmarks"]').first();
  await box.scrollIntoViewIfNeeded();
  await sleep(400);
  await box.tap({ force: true });
  await page.locator("button.pullout-x").waitFor({ state: "visible" });
  await sleep(1800);
  await shot("box");

  // 3. Its game sheet, still on the shelf page.
  await page.locator("button.btn-primary", { hasText: /game sheet|fiche/i }).first().tap();
  await sleep(1600);
  await shot("sheet");

  // 4. The games page.
  await page.keyboard.press("Escape");
  await sleep(500);
  if (await page.locator("button.pullout-x").isVisible().catch(() => false)) await page.locator("button.pullout-x").first().tap();
  await sleep(500);
  await page.goto("https://shelfplay.ca/catalog", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Game sheet|Fiche du jeu/i }).first().waitFor({ state: "visible" });
  await sleep(1200);
  await page.evaluate(() => {
    const top = document.querySelector("button.btn, .game-card, article")?.getBoundingClientRect().top;
    window.scrollTo(0, 520);
    void top;
  });
  await sleep(900);
  await shot("games");

  await context.close();
  console.log(`Captured ${lang}`);
}

await browser.close();
