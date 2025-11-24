import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    turbo: {
      resolveAlias: {
        // Fix for lightningcss issue in Vercel
        lightningcss: "lightningcss-wasm",
      },
    },
  },
};

export default nextConfig;
