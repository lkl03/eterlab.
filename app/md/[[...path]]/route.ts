// Markdown twins of the public pages: /index.md, /work.md, /work/<slug>.md.
//
// Not a public URL by itself: next.config.ts rewrites `<page>.md` here, and
// proxy.ts rewrites a page request that prefers `text/markdown`. The body comes
// from lib/markdown.ts, built from the same data as the HTML page, which this
// response names as its canonical.
import { MARKDOWN_CONTENT_TYPE, markdownPaths, resolveMarkdown } from "../../../lib/markdown";
import { SITE_URL } from "../../../lib/site";

// Regenerated in the background (ISR), like Promptea's twins: a build-time
// prerender is served by Vercel with its own Vary header, a regenerated one
// keeps the `Vary: Accept` set below.
export const revalidate = 300;

export function generateStaticParams() {
  return markdownPaths().map((path) => ({ path }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await ctx.params;
  const page = resolveMarkdown(path);
  if (!page) {
    return new Response("Not found\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  return new Response(page.body, {
    headers: {
      "Content-Type": MARKDOWN_CONTENT_TYPE,
      // The HTML page is the canonical version; this is an alternate format of it.
      Link: `<${SITE_URL}${page.htmlPath}>; rel="canonical"`,
      // The page URL answers HTML or this twin depending on Accept (proxy.ts).
      // Said here and not only in the proxy: on Vercel, a Vary header the proxy
      // adds to a rewrite is dropped.
      Vary: "Accept",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
