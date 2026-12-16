import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const required = [
  "index.html",
  "projects/index.html",
  "projects/cest-deja-lenfer/index.html",
  "projects/morning-press/index.html",
  "projects/reloquay/index.html",
  "projects/shelfplay/index.html",
  "blog/index.html",
  "blog/welcome-to-shelseas-lab/index.html",
  "timeline/index.html",
  "about/index.html",
  "search/index.html",
  "privacy/index.html",
  "terms/index.html",
  "404.html",
  "fr/index.html",
  "fr/projets/index.html",
  "fr/projets/cest-deja-lenfer/index.html",
  "fr/projets/morning-press/index.html",
  "fr/projets/reloquay/index.html",
  "fr/projets/shelfplay/index.html",

  "fr/blogue/index.html",
  "fr/blogue/bienvenue-au-shelseas-lab/index.html",
  "fr/parcours/index.html",
  "fr/a-propos/index.html",
  "fr/recherche/index.html",
  "fr/confidentialite/index.html",
  "fr/conditions/index.html",
  "rss.xml",
  "fr/rss.xml",
  "sitemap-index.xml",
  "robots.txt",
  "favicon.svg",
  "assets/brand/logo-full.svg",
  "assets/brand/icon.svg",
  "assets/brand/og-image.png",
  "pagefind/pagefind.js",
];

const missing = required.filter((file) => !fs.existsSync(path.join(dist, file)));
if (missing.length) {
  console.error("Missing build output:\n" + missing.map((file) => `  ${file}`).join("\n"));
  process.exit(1);
}

const allowedRepos = new Set(["morning-press", "ReloQuay", "alwaysbeshels.github.io"]);

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith(".html") || entry.name.endsWith(".xml")) files.push(full);
  }
  return files;
}

const githubUrl = /https?:\/\/github\.com\/[^\s"'<>)]+/gi;
const problems = [];

for (const file of walk(dist)) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(dist, file);
  const isFrench = rel === "fr" || rel.startsWith(`fr${path.sep}`);
  if (rel.endsWith(".html") && rel !== "404.html") {
    const expected = isFrench ? "fr-CA" : "en-CA";
    if (!html.includes(`lang="${expected}"`)) {
      problems.push(`${rel} is missing lang="${expected}"`);
    }
  }
  if (rel.endsWith(".html") && /rel=["']manifest["']/i.test(html)) {
    problems.push(`${rel} still links a web app manifest`);
  }
  const isRedirect = html.includes('http-equiv="refresh"');
  if (rel.endsWith(".html") && rel !== "404.html" && !isRedirect && !rel.endsWith(`${path.sep}search${path.sep}index.html`) && rel !== "search/index.html" && !rel.endsWith(`${path.sep}recherche${path.sep}index.html`.replaceAll("/", path.sep)) && !rel.includes(`${path.sep}recherche${path.sep}`) && !html.includes('data-pagefind-ignore="all"')) {
    for (const token of ['hreflang="en-CA"', 'hreflang="fr-CA"', 'hreflang="x-default"']) {
      if (!html.includes(token)) problems.push(`${rel} is missing ${token}`);
    }
  }

  for (const match of html.matchAll(githubUrl)) {
    let url;
    try {
      url = new URL(match[0].replace(/&amp;/g, "&"));
    } catch {
      problems.push(`${rel} has an unreadable GitHub URL: ${match[0]}`);
      continue;
    }
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] !== "alwaysbeshels") {
      problems.push(`${rel} links to a GitHub account that is not allowlisted: ${url.href}`);
      continue;
    }
    const repo = parts[1];
    if (repo && !allowedRepos.has(repo)) {
      problems.push(`${rel} links to a GitHub repo that is not public-allowlisted: ${url.href}`);
    }
  }
}

const home = fs.readFileSync(path.join(dist, "index.html"), "utf8");
for (const token of ['content="#AC152B"', "assets/brand/og-image.png", "B. Data Engineer"]) {
  if (!home.includes(token)) problems.push(`home is missing ${token}`);
}
if (home.includes('href="/blog/"') || home.includes('href="/timeline/"')) {
  problems.push("home still links the blog or the standalone timeline");
}

const closures = fs.readFileSync(path.join(dist, "projects/cest-deja-lenfer/index.html"), "utf8");
if (!closures.includes("https://cestdejalenfer.ca/")) {
  problems.push("the closures page does not link the live site");
}
if (/github\.com\/alwaysbeshels\/(?!morning-press|ReloQuay|alwaysbeshels\.github\.io)/.test(closures)) {
  problems.push("the closures page links a GitHub repo other than the public site, Morning Press, or ReloQuay");
}
if (/sits beside the maps|carte marche|mode marche|Auto et marche|Driving \+ walking|same city on foot/.test(closures)) {
  problems.push("the closures page still uses the old map wording");
}
const closuresFr = fs.readFileSync(path.join(dist, "fr/projets/cest-deja-lenfer/index.html"), "utf8");
if (!closuresFr.includes("carte piétonne") || !closuresFr.includes("entraves routières")) {
  problems.push("French closures page is missing carte piétonne or entraves routières");
}
if (/se trouve à côté des cartes|carte marche|mode marche|même ville à pied/.test(closuresFr)) {
  problems.push("French closures page still uses the old map wording");
}

const press = fs.readFileSync(path.join(dist, "projects/morning-press/index.html"), "utf8");
if (!press.includes("https://github.com/alwaysbeshels/morning-press")) {
  problems.push("Morning Press does not link its public repository");
}
if (!press.includes("Live Demo") || !press.includes("https://alwaysbeshels.github.io/morning-press/")) {
  problems.push("Morning Press does not link its live demo");
}
if (/Chez soi|Self-host/.test(press)) problems.push("Morning Press still says self-host or Chez soi");
const pressFacts = press.match(/class="app-hero-facts">([\s\S]*?)<\/p>/)?.[1] ?? "";
if (pressFacts.includes(">MIT<")) problems.push("Morning Press still shows MIT in the facts line");
const pressFr = fs.readFileSync(path.join(dist, "fr/projets/morning-press/index.html"), "utf8");
if (!pressFr.includes("Site démo")) problems.push("French Morning Press does not say Site démo");
if (!pressFr.includes("Logiciel libre")) problems.push("French Morning Press does not say Logiciel libre");
if (pressFr.includes("Code ouvert") || pressFr.includes("Code source")) {
  problems.push("French Morning Press still says Code ouvert or Code source");
}

const reloquay = fs.readFileSync(path.join(dist, "projects/reloquay/index.html"), "utf8");
if (!reloquay.includes("https://github.com/alwaysbeshels/ReloQuay")) {
  problems.push("ReloQuay does not link its public repository");
}
if (!reloquay.includes("Live Demo") || !reloquay.includes("https://alwaysbeshels.github.io/ReloQuay/")) {
  problems.push("ReloQuay does not link its live demo");
}
if (!reloquay.includes("/projects/reloquay-demo-en.mp4") || !reloquay.includes("<video")) {
  problems.push("English ReloQuay is missing its English walkthrough video");
}
if (reloquay.includes("/projects/reloquay-demo-fr.mp4")) {
  problems.push("English ReloQuay still points at the French walkthrough video");
}
if (!fs.existsSync(path.join(dist, "projects/reloquay-demo-en.mp4"))) {
  problems.push("ReloQuay English demo mp4 is missing from dist");
}
if (!fs.existsSync(path.join(dist, "projects/reloquay-demo-fr.mp4"))) {
  problems.push("ReloQuay French demo mp4 is missing from dist");
}
const reloquayFr = fs.readFileSync(path.join(dist, "fr/projets/reloquay/index.html"), "utf8");
if (!reloquayFr.includes("Site démo")) problems.push("French ReloQuay does not say Site démo");
if (!reloquayFr.includes("Logiciel libre")) problems.push("French ReloQuay does not say Logiciel libre");
if (!reloquayFr.includes("Démo")) problems.push("French ReloQuay does not say Démo");
if (!reloquayFr.includes("/projects/reloquay-demo-fr.mp4") || !reloquayFr.includes("<video")) {
  problems.push("French ReloQuay is missing its French walkthrough video");
}
if (reloquayFr.includes("/projects/reloquay-demo-en.mp4")) {
  problems.push("French ReloQuay still points at the English walkthrough video");
}

const shelfplay = fs.readFileSync(path.join(dist, "projects/shelfplay/index.html"), "utf8");
if (!shelfplay.includes("https://shelfplay.ca")) problems.push("ShelfPlay does not link its live site");
if (/github\.com\/alwaysbeshels\/shelfplay/i.test(shelfplay)) {
  problems.push("ShelfPlay links a repository, but the repository is private");
}
if (!shelfplay.includes("/projects/shelfplay-demo-en.mp4") || !shelfplay.includes("<video")) {
  problems.push("English ShelfPlay is missing its English walkthrough video");
}
if (shelfplay.includes("/projects/shelfplay-demo-fr.mp4")) {
  problems.push("English ShelfPlay still points at the French walkthrough video");
}
for (const file of ["shelfplay-demo-en.mp4", "shelfplay-demo-fr.mp4"]) {
  if (!fs.existsSync(path.join(dist, "projects", file))) problems.push(`ShelfPlay ${file} is missing from dist`);
}
const shelfplayFr = fs.readFileSync(path.join(dist, "fr/projets/shelfplay/index.html"), "utf8");
if (!shelfplayFr.includes("https://shelfplay.ca")) problems.push("French ShelfPlay does not link its live site");
if (!shelfplayFr.includes("/projects/shelfplay-demo-fr.mp4") || !shelfplayFr.includes("<video")) {
  problems.push("French ShelfPlay is missing its French walkthrough video");
}
if (shelfplayFr.includes("/projects/shelfplay-demo-en.mp4")) {
  problems.push("French ShelfPlay still points at the English walkthrough video");
}

const timeline = fs.readFileSync(path.join(dist, "timeline/index.html"), "utf8");
if (!timeline.includes("/about/#timeline")) problems.push("English timeline does not redirect to About");

const parcours = fs.readFileSync(path.join(dist, "fr/parcours/index.html"), "utf8");
if (!parcours.includes("/fr/a-propos/#timeline")) problems.push("French timeline does not redirect to About");

const about = fs.readFileSync(path.join(dist, "about/index.html"), "utf8");
for (const token of ["B. Data Engineer", "software engineering", "iA Groupe Financier", "INGtech", "Otomi AI", "Heyday AI", "Bamboo Soft", "Bombardier", "Collège Montmorency", "École de technologie supérieure", "Festival International Bach"]) {
  if (!about.includes(token)) problems.push(`About is missing ${token}`);
}
if (about.includes("ETSClass") || about.includes("TODO: company")) {
  problems.push("About still shows a removed mention or a hidden placeholder");
}
if (/>Data engineer</.test(about) || about.includes(">Data engineer<")) {
  problems.push("About still uses Data engineer as a title");
}

const aPropos = fs.readFileSync(path.join(dist, "fr/a-propos/index.html"), "utf8");
for (const token of ["B. Ingénieure de Données", "génie logiciel", "iA Groupe Financier", "INGtech", "Bamboo Soft", "Bombardier", "Collège Montmorency", "École de technologie supérieure", "Bach"]) {
  if (!aPropos.includes(token)) problems.push(`French About is missing ${token}`);
}

function findWebAppManifests(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...findWebAppManifests(full));
    else if (entry.name.endsWith(".webmanifest") || entry.name === "manifest.json") {
      found.push(path.relative(dist, full));
    }
  }
  return found;
}
const webAppManifests = findWebAppManifests(dist);
if (webAppManifests.length) {
  problems.push("dist still contains a web app manifest: " + webAppManifests.join(", "));
}

if (!fs.existsSync(path.join(dist, "pagefind"))) {
  problems.push("pagefind output is missing");
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(`Checked ${required.length} outputs and GitHub links.`);
