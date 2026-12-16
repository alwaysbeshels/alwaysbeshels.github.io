# Shelsea's Lab

Personal site of Shelsea Saint-Fleur, B. Data Engineer in Greater Montréal. English is the default at `/`. French (Québec) lives under `/fr/`.

The site is a static [Astro](https://astro.build) build, published on GitHub Pages from the workflow in `.github/workflows/deploy.yml`.

## Pages source

GitHub Pages has to build with Actions, not from the files on `main`.

**Settings → Pages → Build and deployment → Source: GitHub Actions**

Until that is set, a push to `main` does not publish the built site. The workflow runs on every push to `main`.

## Locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/, including the Pagefind index
npm run preview  # serve dist/
```

Search is client-side [Pagefind](https://pagefind.app). English search only sees English pages. French search only sees French pages.

## Local testing

`npm run dev` runs a build first, then copies the Pagefind index into `public/pagefind/` (gitignored) so the search dialog works in the dev server.

To review the production build instead:

```sh
npm run build
npm run preview
```

There is no analytics, no cookie, and no third-party font or script. A theme choice is kept in `localStorage` under `shelseas-lab-theme` on the device. See the privacy page.

## Add a project

Create one JSON file in `src/content/projects/`. Copy `morning-press.json` for a public repo, or `cest-deja-lenfer.json` for a live site whose source must not be linked.

| Field | Meaning |
| --- | --- |
| `kind` | `product` (live) or `opensource` |
| `order` | Sort order inside that pile. Lower comes first. |
| `featured` | `true` to show it on the home page. |
| `draft` | `true` to hide it. |
| `live` | Public URL. Omit if there is no public site. |
| `liveLabel` | Optional `{ en, fr }` for the primary button. Morning Press uses "Live Demo" / "Site démo". Omit it and the button says "Visit site". |
| `tagline` | Optional `{ en, fr }`. One short line for the projects card. It has to fit on one line. The longer `summary` stays on the project page. |
| `platforms` | Optional list: `desktop`, `phone`, `watch`, `pdf`. Only include a platform the project actually runs on. |
| `repo` | Public GitHub URL. **Omit this for a private repository.** Never paste a private URL. |
| `license` | SPDX id, when the project is public. |
| `tags`, `metrics` | Short labels, with `en` and `fr`. Metric values sit on the project page, under the buttons. |
| `image` | Optional. A file on this site, for example `/projects/your-slug.svg`. Use the project's own logo or favicon. Omit it when there isn't one. **Never use the Shelsea's Lab flask.** |
| `imageAlt` | Required when `image` is set. `en` and `fr` descriptions of that image. |
| `longDescription` | Optional. One lead paragraph per language, shown under the tagline on the project page. |
| `features` | Optional. `en` and `fr` lists of real capabilities. Omit the field rather than invent a line. |
| `featureGroups` | Optional. Use this instead of `features` when the list splits into titled parts. Each group has `title` and `items`, both `{ en, fr }`. |
| `requirements` | Optional. `en` and `fr` lists of accounts or services the project’s own docs say you need. |
| `stack` | Optional. `en` and `fr` lists of technologies the project actually publishes. Leave it out otherwise. The project page titles this block Technologies. |
| `demo` | Optional. `{ src: { en, fr }, poster?: { en, fr }, alt: { en, fr }, caption?: { en, fr } }`. One walkthrough video per Lab language (for example `/projects/reloquay-demo-en.mp4` and `…-fr.mp4`). Prefer this when a recorded pass of the product exists. |
| `screenshots` | Optional. `{ src, srcFr?, alt: { en, fr }, caption?: { en, fr }, frame?: "desktop" \| "phone" }`. `src` is a file on this site; `srcFr` is an optional capture of the French interface for the French page. `phone` frames the shot as a phone. With a `demo` and only phone shots, the page shows the video on the left and the phones to its right. Omit the list when there is no real capture. **Never use the Shelsea's Lab flask.** |
| `socials` | Optional. `{ network: "instagram" \| "facebook", href }` for a project's own profiles. Never a private repository. |
| `theme` | Open source only. Projects that share `theme.id` are listed together. `theme.order` sorts the groups. Each language has a `title` and a `summary`. |
| `en`, `fr` | `title`, `summary`, `body` (paragraphs), optional `points`. |

The filename, without `.json`, is the URL slug in both languages: `/projects/your-slug/` and `/fr/projets/your-slug/`.

`scripts/check-dist.mjs` fails the build if a page links a GitHub repo other than your profile, `morning-press`, `ReloQuay`, or this site repo. When you publish another public repo, add its name to `allowedRepos` in that script.

## Add a post

The blog is built, and it is hidden. `showBlog` in `src/data/site.ts` is `false`, so the nav, the footer, the sitemap, and Pagefind leave it out, and the pages send `noindex`. Set `showBlog` to `true` to put it back.

Add a pair of Markdown files with the same `translationKey`.

- English: `src/content/blog/en/your-slug.md` → `/blog/your-slug/`
- French: `src/content/blog/fr/votre-slug.md` → `/fr/blogue/votre-slug/`

```md
---
title: Post title
description: One sentence for the index, search, and RSS.
date: 2026-11-26
lang: en
translationKey: shared-id
---
```

`lang` is `en` or `fr`. RSS is `/rss.xml` and `/fr/rss.xml`.

## Fill in the timeline

The timeline is a section of About (`/about/#timeline`, `/fr/a-propos/#timeline`). `/timeline/` and `/fr/parcours/` redirect there.

Edit `src/data/timeline.ts`. The file comments are the full instructions. Short version:

1. Replace each `TODO` with the real fact. Do not guess an employer, a title, or a date.
2. Set `start` to `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. Use `end: null` and `current: true` when the role is ongoing.
3. Set `hidden` to `false` and `placeholder` to `false` once the title, the organization, and the dates are real. A `hidden` entry is not rendered.
4. Write both `en` and `fr`. The array order is the page order, newest first. `group: "experience"` is paid work. `group: "volunteer"` is Bénévolat. `group: "education"` is Formation, including certifications.

The public timeline has three sections. Professional experience follows her CV: iA Groupe Financier, INGtech Inc, Otomi AI, two Heyday AI co-ops, Bamboo Soft, and Bombardier Inc. Volunteering is the Festival International Bach Montréal role. Education is a bachelor’s in software engineering at ÉTS (génie logiciel) and Computer Science Technology at Collège Montmorency. Projects stay on the projects page, not on the timeline. Her title on the site is **B. Data Engineer** in English and **B. Ingénieure de Données** in French. Do not write “engineer” or “ingénieure” alone as her title. She has a bachelor’s in engineering and is not a member of the Ordre des ingénieurs du Québec. Bullets and pills only repeat facts already public. Do not invent an achievement.

## How to say Shelsea

A speaker button next to her name plays `public/audio/shelsea.mp3`. fr-CA-SylvieNeural says “Chelsi Saint-Fleur” in one breath. To replace it, put your own file at that same path. If the file cannot play, the button falls back to the browser speech API saying “Shell. Sea.”

In French, open source and the source link both say **Logiciel libre**.

## Brand files

Icons and the web manifest that the browser loads live in `public/` (`/favicon.ico`, `/site.webmanifest`, and the rest). The logo, icon, Open Graph image, and a copy of the manifest live in `public/assets/brand/`. Theme colour is `#AC152B`.

## Français — ajouter du contenu

- **Projet** : un fichier JSON dans `src/content/projects/`, avec les textes `en` et `fr`. Pas de champ `repo` si le dépôt est privé. Pour le logiciel libre, un `theme` (`id`, `order`, `title`, `summary`) regroupe les projets qui partagent le même `id`. `image` est facultatif : le logo du projet, ou rien. Sans image, la carte montre les initiales. Jamais la fiole du Shelsea's Lab. `platforms` (`desktop`, `phone`, `watch`, `pdf`) affiche les petites icônes sur la carte et sur la fiche.
- **Billet** : deux fichiers Markdown, même `translationKey`, dans `src/content/blog/en/` et `src/content/blog/fr/`.
- **Parcours** : `src/data/timeline.ts`. Remplacer les `TODO`, puis mettre `placeholder` à `false`. Ne pas inventer d'employeur, de titre ou de date.
