import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [new URL("https://images2.imgbox.com/**")],
  },
};

export default nextConfig;
