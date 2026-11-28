// robots.txt, written as text and served by app/robots.txt/route.ts: Next's
// MetadataRoute.Robots can't emit the `Content-Signal` line (contentsignals.org).
import { SITE_URL } from "./site";

// Private routes. /admin also sends `noindex, nofollow` from its own metadata.
// /_next/ is deliberately NOT blocked: it serves the CSS/JS Google needs to
// render the pages and every next/image URL (/_next/image?url=…).
export const DISALLOW = ["/api/", "/admin"];

// AI crawlers and assistants we want to read the public site. A bot that
// matches its own group ignores the `*` group, so each group repeats DISALLOW
// and the content signal.
export const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
];

/**
 * What the content may be used for: search results, answering a user's
 * question (ai-input) and model training (ai-train). The owner's call
 * (28/11/2026): yes to all three, in line with the crawlers allowed above.
 */
export const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=yes";

function group(userAgents: string[]): string {
  return [
    ...userAgents.map((ua) => `User-Agent: ${ua}`),
    `Content-Signal: ${CONTENT_SIGNAL}`,
    "Allow: /",
    ...DISALLOW.map((path) => `Disallow: ${path}`),
  ].join("\n");
}

export function robotsTxt(): string {
  return (
    [
      "# Content signals say how this site's content may be used: https://contentsignals.org",
      group(["*"]),
      group(AI_BOTS),
      `Sitemap: ${SITE_URL}/sitemap.xml`,
    ].join("\n\n") + "\n"
  );
}
