import type { Metadata } from "next";
import { WORK_INDEX_DESCRIPTION as DESCRIPTION, WORK_INDEX_TITLE as TITLE } from "../../lib/work";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/work",
    // The markdown twin of this page (lib/markdown.ts), for AI agents.
    types: { "text/markdown": "/work.md" },
  },
  openGraph: {
    type: "website",
    url: "/work",
    title: `${TITLE} – eterlab.`,
    description: DESCRIPTION,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "eterlab.",
      },
    ],
  },
};

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
