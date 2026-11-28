import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Markdown twins for AI agents: `<page URL>.md` (the home at /index.md) is
    // served by app/md/[[...path]]/route.ts. beforeFiles, so /work/[slug] never
    // sees a slug such as "lippia.md". proxy.ts skips paths with a dot.
    return {
      beforeFiles: [
        { source: "/index.md", destination: "/md" },
        { source: "/:path*.md", destination: "/md/:path*" },
      ],
    };
  },
};

export default nextConfig;
