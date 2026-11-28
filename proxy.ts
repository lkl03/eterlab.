// Request interceptor (Next.js 16 names it proxy.ts). Two jobs, both for AI
// agents, on page requests only:
//
// 1. Content negotiation: a request that prefers `text/markdown` gets the
//    page's markdown twin at the same URL. `?format=html` opts out. Browsers
//    never ask for markdown, so people keep getting HTML.
// 2. Link headers (RFC 8288): where a program finds the sitemap, llms.txt and
//    the page's markdown twin before reading a byte of HTML.
import { NextResponse, type NextRequest } from "next/server";

import { prefersMarkdown, twinRouteFor, twinUrlFor } from "./lib/negotiate";

const SITE_LINKS = ['</sitemap.xml>; rel="sitemap"', '</llms.txt>; rel="describedby"; type="text/plain"'];

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const twin = searchParams.get("format") === "html" ? null : twinRouteFor(pathname);

  if (twin && prefersMarkdown(request.headers.get("accept"))) {
    const res = NextResponse.rewrite(new URL(twin, request.url));
    // Also set by the twin route itself: Vercel drops this one on a rewrite.
    res.headers.append("Vary", "Accept");
    return res;
  }

  const res = NextResponse.next();
  const links = [...SITE_LINKS];
  if (twinRouteFor(pathname)) links.push(`<${twinUrlFor(pathname)}>; rel="alternate"; type="text/markdown"`);
  res.headers.set("Link", links.join(", "));
  return res;
}

// Pages only: skip API routes, the private admin, Next internals, the twins'
// own route and any path with a file extension (robots.txt, llms.txt, *.md…).
export const config = { matcher: ["/((?!api|admin|_next|md(?:/|$)|.*\\..*).*)"] };
