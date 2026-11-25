/**
 * Configuração do Vitest. Dois modos, escolhidos pela variável VITEST_INT:
 * - unitário (padrão): ambiente jsdom, arquivos *.test.ts(x), sem banco.
 * - integração (VITEST_INT=1): ambiente node, arquivos *.int.test.ts, Supabase local, um
 *   arquivo por vez (compartilham o banco).
 * Rode sempre pelos scripts npm (passam por scripts/vitest.mjs — correção para Windows).
 */
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

// No Windows, um cwd com letra de unidade minúscula ("c:\") faz o Vitest carregar
// dois módulos diferentes; normalizamos a raiz para maiúscula.
const root = path
  .dirname(fileURLToPath(import.meta.url))
  .replace(/^[a-z]:/, (d) => d.toUpperCase());
const integration = process.env.VITEST_INT === "1";

export default defineConfig({
  root,
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.join(root, "src"),
      // `server-only` lança erro fora de Server Components; nos testes é um módulo vazio.
      "server-only": path.join(root, "src/test/empty-module.ts"),
    },
  },
  test: {
    environment: integration ? "node" : "jsdom",
    setupFiles: integration ? ["src/test/setup-int.ts"] : ["src/test/setup.ts"],
    include: integration ? ["src/**/*.int.test.ts"] : ["src/**/*.test.{ts,tsx}"],
    exclude: ["node_modules", "e2e", ...(integration ? [] : ["src/**/*.int.test.ts"])],
    fileParallelism: !integration,
    testTimeout: integration ? 60_000 : 5_000,
    hookTimeout: integration ? 120_000 : 10_000,
  },
});
