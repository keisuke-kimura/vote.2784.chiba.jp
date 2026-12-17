import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // トップは2027年市議選のページへ。2025年市長選のトップは /mayor-2025 に移した
  async redirects() {
    return [{ source: "/", destination: "/council", permanent: false }];
  },
};

export default nextConfig;
