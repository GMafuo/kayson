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
    // 90 : les photos sombres, où la compression se voit
    qualities: [75, 90],
    remotePatterns: [new URL("https://cdn-images.dzcdn.net/images/cover/**")],
  },
};

export default nextConfig;
