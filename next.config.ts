import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      new URL("https://api.builder.io/api/v1/**"),
      new URL("https://cdn.builder.io/api/v1/**"),
    ],
  },
};

export default nextConfig;
