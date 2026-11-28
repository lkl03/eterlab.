// Content negotiation for AI agents. A page request that prefers
// `text/markdown` gets the page's markdown twin at the same URL; browsers never
// list text/markdown, so HTML stays the default for people.
//
// proxy.ts imports this on every page request, so it stays free of the content
// modules: whether a page has a twin is decided from the URL shape alone. A
// /work/<slug> that doesn't exist answers 404 in either format.

/** q-value of a media type in an Accept header; 0 when it isn't listed. */
function qOf(accept: string, type: string): number {
  let best = 0;
  for (const part of accept.split(",")) {
    const [name, ...params] = part.trim().split(";");
    if (name.trim().toLowerCase() !== type) continue;
    let q = 1;
    for (const p of params) {
      const m = /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(p);
      if (m) q = Number(m[1]);
    }
    if (Number.isFinite(q) && q > best) best = Math.min(q, 1);
  }
  return best;
}

/**
 * True when the client asks for markdown at least as strongly as for HTML.
 * A wildcard doesn't count: only an explicit `text/markdown` opts in.
 */
export function prefersMarkdown(accept: string | null | undefined): boolean {
  if (!accept) return false;
  const md = qOf(accept, "text/markdown");
  return md > 0 && md >= qOf(accept, "text/html");
}

const SLUG = /^\/work\/([a-z0-9][a-z0-9-]*)$/i;

function normalize(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

/**
 * Internal route of the twin for a page path (`/` → `/md`,
 * `/work/lippia` → `/md/work/lippia`), or null when the page has none.
 */
export function twinRouteFor(pathname: string): string | null {
  const p = normalize(pathname);
  if (p === "/") return "/md";
  if (p === "/work") return "/md/work";
  const m = SLUG.exec(p);
  return m ? `/md/work/${m[1]}` : null;
}

/** Public URL of the twin: the page URL plus `.md`, the home at `/index.md`. */
export function twinUrlFor(pathname: string): string {
  const p = normalize(pathname);
  return p === "/" ? "/index.md" : `${p}.md`;
}
