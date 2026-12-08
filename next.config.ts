import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL("https://cdn-images.dzcdn.net/images/cover/**")],
  },
};

export default nextConfig;
