import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/a-propos", destination: "/#artiste", permanent: true },
      { source: "/galerie", destination: "/#discographie", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
    ];
  },
  images: {
    remotePatterns: [new URL("https://cdn-images.dzcdn.net/images/cover/**")],
  },
};

export default nextConfig;
