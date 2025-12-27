import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use default server rendering for Vercel deployment
  // Remove 'output: export' to enable server-side features
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
