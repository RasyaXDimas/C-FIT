import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The runner image copies only .next/standalone.
  output: 'standalone',
  poweredByHeader: false,
};

export default nextConfig;
