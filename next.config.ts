import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 2027年市議選のページをトップに置き、2025年市長選は /archive/mayor-2025 にまとめた。
  // 以前のURLは新しい場所へ転送する
  async redirects() {
    return [
      { source: "/council", destination: "/", permanent: true },
      { source: "/council/:path*", destination: "/:path*", permanent: true },
      { source: "/mayor-2025", destination: "/archive/mayor-2025", permanent: true },
      // 市長選の候補者は数字のID。市議選の候補者ページ（/candidates/n01 など）は転送しない
      { source: "/candidates/:id(\\d+)", destination: "/archive/mayor-2025/candidates/:id", permanent: true },
      { source: "/early-voting", destination: "/archive/mayor-2025/early-voting", permanent: true },
      { source: "/history", destination: "/archive/mayor-2025/history", permanent: true },
    ];
  },
};

export default nextConfig;
