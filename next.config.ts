import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets a second dev server run side by side (e.g. for automated tests).
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
