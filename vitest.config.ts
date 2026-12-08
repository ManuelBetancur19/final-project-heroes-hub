import { defineConfig } from "vitest/config";

// Vitest ejecuta las pruebas unitarias; Playwright usa los archivos .spec.ts.
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
