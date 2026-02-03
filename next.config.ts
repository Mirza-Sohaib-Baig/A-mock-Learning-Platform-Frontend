import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // eslint config moved to eslint.config.mjs (Next.js 16+)
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
  // experimental: {
  //   turbopackUseSystemTlsCerts: true,
  // },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.builder.io",
        pathname: "/api/v1/**",
      },
      {
        protocol: "https",
        hostname: "cdn.builder.io",
        pathname: "/api/v1/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/api/**",
      },
      {
        protocol: "https",
        hostname: "course-test-83545e.nyc3.digitaloceanspaces.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "events-banner-images.nyc3.digitaloceanspaces.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.example.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "stellarlmsstorageaccount.blob.core.windows.net",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;

