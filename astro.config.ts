import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { site as siteMeta } from "./src/data/site";
import { loadAlternateMap } from "./src/i18n/alternates";

const site = "https://alwaysbeshels.github.io";
const alternates = loadAlternateMap();

export default defineConfig({
  site,
  trailingSlash: "always",
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      filter: (page) => {
        if (page.includes("/404")) return false;
        if (/\/timeline\/|\/parcours\//.test(page)) return false;
        if (!siteMeta.showBlog && /\/(blog|blogue)(\/|$)|rss\.xml$/.test(page)) return false;
        return true;
      },
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const pair = alternates.get(pathname);
        if (!pair) return item;
        return {
          ...item,
          links: [
            { lang: "en-CA", url: new URL(pair.en, site).href },
            { lang: "fr-CA", url: new URL(pair.fr, site).href },
            { lang: "x-default", url: new URL(pair.en, site).href },
          ],
        };
      },
    }),
  ],
});
