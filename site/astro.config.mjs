import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";

export default defineConfig({
  site: "https://grimoriobr.com",
  integrations: [sitemap({ filter: (page) => !page.includes("/busca/") })],
  vite: {
    server: { fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] } },
  },
});
