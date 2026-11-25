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
