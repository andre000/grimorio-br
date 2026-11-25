import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  vite: {
    server: { fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] } },
  },
});
