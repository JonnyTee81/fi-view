import type { NextConfig } from "next";

const isExtension = process.env.BUILD_TARGET === 'extension';

const nextConfig: NextConfig = {
  ...(isExtension && {
    output: 'export',
    distDir: 'out',
  }),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
