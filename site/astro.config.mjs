import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";
import { loadCatalog } from "#shared/catalog.ts";
import { unindexedPaths } from "#shared/indexing.ts";

const unindexed = unindexedPaths(loadCatalog());

export default defineConfig({
  site: "https://grimoriobr.com",
  integrations: [sitemap({ filter: (page) => !page.includes("/busca/") && !unindexed.has(new URL(page).pathname) })],
  vite: {
    server: { fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] } },
  },
});
