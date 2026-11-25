/**
 * Configuração do Next.js.
 * - cacheComponents/partialPrefetching: modelo de cache do Next 16 ("use cache" + Suspense).
 * - typescript.tsconfigPath: o build tipa só o app (tsconfig.build.json); `npm run typecheck`
 *   tipa o projeto inteiro, incluindo testes e scripts.
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O build tipa só o app; `npm run typecheck` tipa tudo (inclui testes e scripts).
  typescript: { tsconfigPath: "tsconfig.build.json" },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
