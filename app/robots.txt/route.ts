// /robots.txt. Served from a route rather than app/robots.ts because the file
// carries a Content-Signal line that MetadataRoute.Robots can't express.
import { robotsTxt } from "../../lib/robots";

export const dynamic = "force-static";

export function GET() {
  return new Response(robotsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
