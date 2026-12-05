import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL ?? (
  process.env.VERCEL_ENV
    ? undefined
    : "http://localhost:3001"
);

if (!backendUrl) {
  throw new Error("BACKEND_URL is required on Vercel and must point to the deployed NestJS API.");
}

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl.replace(/\/$/, "")}/:path*`,
      },
    ];
  },
};

export default nextConfig;
