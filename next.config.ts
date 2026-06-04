import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      new URL("https://images2.imgbox.com/**"),
      new URL("https://live.staticflickr.com/**"),
      new URL("https://*.staticflickr.com/**"),
      new URL("https://imgur.com/**"),
      new URL("https://i.imgur.com/**"),
    ],
  },
};

export default nextConfig;
