import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  sassOptions: {
    // Lets SCSS Modules write: @use "styles/abstracts" as *;
    loadPaths: [path.join(import.meta.dirname, "src")],
  },
};

export default nextConfig;
