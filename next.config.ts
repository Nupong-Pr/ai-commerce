import type { NextConfig } from "next";

/**
 * Image hosts: the two local MinIO addresses for dev, plus whatever host
 * `S3_PUBLIC_URL` points at (Garage / CDN) in production — so switching
 * storage is an env change, not a code change.
 */
type RemotePatterns = NonNullable<NextConfig["images"]>["remotePatterns"];

const remotePatterns: RemotePatterns = [
  { protocol: "http", hostname: "localhost", port: "9000", pathname: "/**" },
  { protocol: "http", hostname: "127.0.0.1", port: "9000", pathname: "/**" },
];

if (process.env.S3_PUBLIC_URL) {
  try {
    const u = new URL(process.env.S3_PUBLIC_URL);
    const protocol = u.protocol.replace(":", "");
    if (protocol === "http" || protocol === "https") {
      remotePatterns.push({ protocol, hostname: u.hostname, port: u.port, pathname: "/**" });
    }
  } catch {
    // Malformed S3_PUBLIC_URL — leave it to the storage layer to complain.
  }
}

const nextConfig: NextConfig = {
  // Minimal production image for the self-hosted deploy (Dokploy).
  output: "standalone",
  images: { remotePatterns },
};

export default nextConfig;
