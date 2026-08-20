import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  experimental: {
    // Aumentar límite de body para subida de archivos de audio (hasta 20 MB)
    serverActions: {
      bodySizeLimit: '20mb',
    },
  },
};

export default nextConfig;
