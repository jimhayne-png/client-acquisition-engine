import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/", destination: "/engine", permanent: false },
    ];
  },
  outputFileTracingIncludes: {"/engine/daily":["./public/engine-vip/*.jpg"]},
  async headers() {
    return [
      { source: "/engine/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/engine/master-admin", headers: [{ key: "Referrer-Policy", value: "same-origin" }] },
    ];
  },
};

export default nextConfig;
