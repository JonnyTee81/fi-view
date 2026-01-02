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
  // Performance optimizations
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
  // Optimize production builds
  productionBrowserSourceMaps: false,
  // Enable React strict mode for better performance warnings
  reactStrictMode: true,
};

export default nextConfig;
