import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // Enable App Router support if needed
    appDir: true,
  },
  // Enable API routes and dynamic routes
  // No additional configuration needed for basic API and dynamic routes
  // They work automatically with the correct folder structure
};

export default nextConfig;
