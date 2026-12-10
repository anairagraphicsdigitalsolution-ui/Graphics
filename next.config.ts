import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  // Keep output tracing scoped to this portfolio when the parent folder has another lockfile.
  outputFileTracingRoot: process.cwd(),
  images: { unoptimized: true },
};
export default nextConfig;
