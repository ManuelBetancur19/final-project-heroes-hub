import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  {
    // Estos proyectos tienen configuración o comprobaciones propias.
    ignores: [
      "apps/web/**",
      "labs/signals/**",
      "node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  {
    // Revisa JavaScript y TypeScript del laboratorio y del dominio.
    files: ["**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },
]);
