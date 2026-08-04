import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/aiconsult",
        destination: "/consult",
        permanent: true,
      },
      {
        source: "/aiconsult/:path*",
        destination: "/consult",
        permanent: true,
      },
      {
        source: "/products/consult-desk",
        destination: "/consult",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
