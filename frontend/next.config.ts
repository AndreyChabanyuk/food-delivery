import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_API_URL ?? (
  process.env.NODE_ENV === 'production'
    ? undefined
    : "http://localhost:3001"
);

if (!backendUrl) {  
  throw new Error("BACKEND_API_URL is required in production and must point to the deployed NestJS API.");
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
