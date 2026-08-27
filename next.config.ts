import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Minimal production image for self-hosted deploy (Dokploy on EC2).
  output: "standalone",
  images: {
    remotePatterns: [
      // Local MinIO (dev). In production add the Garage public host here.
      { protocol: "http", hostname: "localhost", port: "9000", pathname: "/**" },
      { protocol: "http", hostname: "127.0.0.1", port: "9000", pathname: "/**" },
    ],
  },
};

export default nextConfig;
