#!/usr/bin/env node
// Acceptance checks for what the site serves to AI agents (Promptea Agent-Ready
// fixes markdown.twin, markdown.negotiation, markdown.alternate, bots.signals,
// discovery.links and api.webmcp), plus the regressions that matter: browsers
// still get HTML and pages without a twin don't pretend to have one.
//
//   npm run check:agent-ready                      # http://localhost:3000
//   npm run check:agent-ready -- https://eterlab.co
//
// Exits 1 when any check fails.

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/+$/, "");
const BROWSER_ACCEPT = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";

const results = [];
async function check(name, fn) {
  try {
    const detail = await fn();
    results.push({ ok: true, name, detail });
  } catch (err) {
    results.push({ ok: false, name, detail: err instanceof Error ? err.message : String(err) });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const get = (path, accept) => fetch(`${base}${path}`, { headers: accept ? { accept } : {}, redirect: "manual" });
const type = (res) => (res.headers.get("content-type") ?? "").split(";")[0].trim();

// markdown.twin: every public page has a .md twin, generated from the page data.
for (const path of ["/index.md", "/work.md", "/work/jinetes.md", "/work/lippia.md"]) {
  await check(`twin ${path} answers 200 text/markdown`, async () => {
    const res = await get(path);
    const body = await res.text();
    assert(res.status === 200, `status ${res.status}`);
    assert(type(res) === "text/markdown", `content-type ${type(res)}`);
    assert(/^# \S/.test(body) && !/^\s*</.test(body), "body is not markdown");
    assert(/rel="canonical"/.test(res.headers.get("link") ?? ""), "no canonical Link");
    return `${body.length} bytes`;
  });
}

await check("twin of an unknown case is a 404", async () => {
  const res = await get("/work/does-not-exist.md");
  assert(res.status === 404, `status ${res.status}`);
});

// markdown.negotiation: same URL, markdown when asked for.
for (const path of ["/", "/work", "/work/bioprotece"]) {
  await check(`${path} with Accept: text/markdown answers markdown`, async () => {
    const res = await get(path, "text/markdown");
    assert(res.status === 200, `status ${res.status}`);
    assert(type(res) === "text/markdown", `content-type ${type(res)}`);
    const vary = (res.headers.get("vary") ?? "").toLowerCase();
    assert(vary.split(",").some((v) => v.trim() === "accept"), `Vary is "${vary}"`);
  });
}

await check("a browser still gets HTML", async () => {
  const res = await get("/", BROWSER_ACCEPT);
  assert(res.status === 200 && type(res) === "text/html", `${res.status} ${type(res)}`);
});

await check("?format=html opts out of markdown", async () => {
  const res = await get("/?format=html", "text/markdown");
  assert(type(res) === "text/html", `content-type ${type(res)}`);
});

// markdown.alternate: the HTML announces its twin.
for (const [path, twin] of [["/", "/index.md"], ["/work", "/work.md"], ["/work/kivnon-sas", "/work/kivnon-sas.md"]]) {
  await check(`${path} announces ${twin} in <head>`, async () => {
    const html = await (await get(path, BROWSER_ACCEPT)).text();
    const tag = html.match(/<link[^>]*text\/markdown[^>]*>/i)?.[0] ?? "";
    assert(tag.includes(twin), `tag: ${tag || "none"}`);
  });
}

// discovery.links: Link header on pages.
await check("pages send a discovery Link header", async () => {
  const link = (await get("/work", BROWSER_ACCEPT)).headers.get("link") ?? "";
  for (const want of ['rel="sitemap"', 'rel="describedby"', '</work.md>; rel="alternate"; type="text/markdown"']) {
    assert(link.includes(want), `missing ${want} in: ${link}`);
  }
  return link;
});

// bots.signals: Content-Signal in robots.txt, same rules as before.
await check("robots.txt declares Content-Signal and keeps the rules", async () => {
  const res = await get("/robots.txt");
  const body = await res.text();
  assert(res.status === 200 && type(res) === "text/plain", `${res.status} ${type(res)}`);
  assert(/^Content-Signal: search=yes, ai-input=yes, ai-train=yes$/m.test(body), "no Content-Signal line");
  for (const line of ["User-Agent: *", "User-Agent: GPTBot", "Disallow: /api/", "Disallow: /admin", "Sitemap: "]) {
    assert(body.includes(line), `missing "${line}"`);
  }
});

// api.webmcp: the contact form is described as a tool in the raw HTML.
await check("the contact form carries WebMCP attributes", async () => {
  const html = await (await get("/", BROWSER_ACCEPT)).text();
  const form = html.match(/<form[^>]*toolname[^>]*>/i)?.[0] ?? "";
  assert(/toolname="contact_eterlab"/.test(form), `form: ${form || "none"}`);
  assert((html.match(/toolparamdescription=/g) ?? []).length >= 3, "inputs lack toolparamdescription");
});

// llms.txt lists the twins.
await check("llms.txt links the markdown twins", async () => {
  const body = await (await get("/llms.txt")).text();
  assert(body.includes("/index.md)") && body.includes("/work/jinetes.md)"), "no .md links");
});

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? `  (${r.detail})` : ""}`);
console.log(`\n${results.length - failed.length}/${results.length} checks passed against ${base}`);
process.exit(failed.length ? 1 : 0);
