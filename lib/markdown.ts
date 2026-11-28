// Markdown twins of the public pages, for AI agents: /index.md, /work.md and
// /work/<slug>.md (served by app/md/[[...path]]/route.ts, and at the page's own
// URL to clients that send `Accept: text/markdown`, see proxy.ts).
//
// Built from the same data the HTML renders (lib/i18n.ts, lib/work.ts), never
// from a hand-written copy, so a twin can't drift from its page. Spanish, the
// language the pages render first. Only facts the site already publishes.
import { COPY } from "./i18n";
import { PRODUCTS } from "./products";
import { SITE, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "./site";
import {
  CLIENT_WORKS,
  HOME_LATEST_COUNT,
  LATEST_WORKS,
  SPOTLIGHT_WORK,
  WORKS,
  WORK_INDEX_DESCRIPTION,
  WORK_INDEX_TITLE,
  getNextWork,
  getWorkBySlug,
  type CaseChapter,
  type Work,
  type WorkMedia,
} from "./work";

export const MARKDOWN_CONTENT_TYPE = "text/markdown; charset=utf-8";

const es = COPY.es;

export type MarkdownPage = {
  /** Path of the HTML page this twin mirrors (its canonical). */
  htmlPath: string;
  body: string;
};

/** Non-breaking spaces and stray indentation out; one space between words. */
function clean(text: string): string {
  return text.replace(/ /g, " ").replace(/[ \t]+/g, " ").trim();
}

/**
 * Multi-line copy as markdown blocks: one paragraph per line, and consecutive
 * "- " lines kept together as a list (the same rule the case pages render with).
 */
function blocks(text: string): string {
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) out.push(list.join("\n"));
    list = [];
  };
  for (const raw of text.split("\n")) {
    const line = clean(raw);
    if (!line) continue;
    if (line.startsWith("- ")) list.push(line);
    else {
      flush();
      out.push(line);
    }
  }
  flush();
  return out.join("\n\n");
}

const abs = (path: string) => `${SITE_URL}${path}`;
const caseUrl = (w: Work) => abs(`/work/${w.slug}`);

/** Title, one-line description and source URL: the head of every twin. */
function head(title: string, description: string, htmlPath: string): string[] {
  return [`# ${clean(title)}`, "", `> ${clean(description)}`, "", `Fuente: ${abs(htmlPath)}`, ""];
}

function contactLines(): string[] {
  const f = es.footer;
  return [
    `- Email: ${SITE.email}`,
    `- WhatsApp: ${f.whatsappNumber} (${f.social.whatsapp})`,
    `- Formulario: ${abs("/#contact")}`,
    `- Ubicación: ${f.location}`,
  ];
}

function profileLines(): string[] {
  const s = es.footer.social;
  return [`- Instagram: ${s.instagram}`, `- LinkedIn: ${s.linkedin}`, `- TikTok: ${s.tiktok}`];
}

/** One work as a short list entry: what it is, then its links. */
function workEntry(w: Work, level: "##" | "###"): string[] {
  const links = [`[caso](${caseUrl(w)})`];
  if (w.liveUrl) links.push(`[sitio](${w.liveUrl})`);
  return [`${level} ${w.title}`, "", `${w.badge.es} · ${w.year} · ${w.role.es}`, "", clean(w.summary.es), "", links.join(" · "), ""];
}

function homeMarkdown(): MarkdownPage {
  const spotlight = SPOTLIGHT_WORK;
  const cs = spotlight.caseStudy;
  const latest = LATEST_WORKS.filter((w) => w.slug !== spotlight.slug).slice(0, HOME_LATEST_COUNT);
  const statement = blocks(es.statement.desc);

  const lines = [
    ...head(SITE_TITLE, SITE_DESCRIPTION, "/"),
    `eterlab. — ${clean(es.hero.subtitle)}`,
    "",
    `## ${es.spotlight.pill}: ${spotlight.title}`,
    "",
    ...(cs ? [`**${clean(cs.headline.es)}**`, ""] : []),
    clean(es.spotlight.lead),
    "",
    [`[caso](${caseUrl(spotlight)})`, spotlight.liveUrl ? `[sitio](${spotlight.liveUrl})` : ""].filter(Boolean).join(" · "),
    "",
    `## ${es.featured.title}`,
    "",
    clean(es.featured.desc),
    "",
    ...latest.flatMap((w) => workEntry(w, "###")),
    `Todos los trabajos: ${abs("/work")}`,
    "",
    `## ${es.projects.title}`,
    "",
    clean(es.projects.kicker),
    "",
    ...PRODUCTS.map((p) => `- [${p.name}](${p.url}): ${p.badge}. ${clean(p.desc)}`),
    "",
    `## ${es.statement.tag}`,
    "",
    `**${clean(es.statement.descStrong)}**`,
    "",
    statement,
    "",
    `## ${es.contact.title}`,
    "",
    clean(es.contact.desc),
    "",
    ...contactLines(),
    "",
    "## Perfiles",
    "",
    ...profileLines(),
    "",
  ];
  return { htmlPath: "/", body: lines.join("\n") };
}

function workIndexMarkdown(): MarkdownPage {
  const lines = [
    ...head(WORK_INDEX_TITLE, WORK_INDEX_DESCRIPTION, "/work"),
    `${es.workIndex.title} ${clean(es.workIndex.desc)}`,
    "",
    ...CLIENT_WORKS.flatMap((w) => workEntry(w, "##")),
  ];
  return { htmlPath: "/work", body: lines.join("\n") };
}

function mediaLine(m: WorkMedia, badge?: string): string {
  const caption = m.caption ? `: ${clean(m.caption.es)}` : "";
  return `- ${badge ? `${badge} — ` : ""}Imagen (${m.kind === "mobile" ? "celular" : "escritorio"}): ${clean(m.alt.es)}${caption}`;
}

function chapterMarkdown(ch: CaseChapter, n: number): string[] {
  const c = es.caseStudy;
  const title = [ch.titleLead?.es, ch.title.es].filter(Boolean).map((t) => clean(t as string)).join(" ");
  const lines = [`## ${String(n).padStart(2, "0")}. ${title}`, "", `*${clean(ch.kicker.es)}*`, "", blocks(ch.body.es), ""];
  if (ch.tags?.length) lines.push(ch.tags.map((t) => clean(t.es)).join(" · "), "");
  if (ch.stats?.length) lines.push(...ch.stats.map((s) => `- **${s.value}** ${clean(s.label.es)}`), "");
  if (ch.features?.length) lines.push(...ch.features.map((f) => `- **${clean(f.label.es)}**: ${clean(f.text.es)}`), "");
  if (ch.media?.length) lines.push(...ch.media.map((m) => mediaLine(m)), "");
  if (ch.pairs?.length) {
    for (const p of ch.pairs) {
      if (p.label) lines.push(`**${clean(p.label.es)}**`, "");
      lines.push(mediaLine(p.before, c.before), mediaLine(p.after, c.after), "");
    }
  }
  return lines;
}

function caseMarkdown(w: Work): MarkdownPage {
  const c = es.caseStudy;
  const htmlPath = `/work/${w.slug}`;
  const cs = w.caseStudy;
  const fact = (label: string, value: string) => `- ${label.charAt(0).toUpperCase()}${label.slice(1)}: ${value}`;
  const facts = [
    fact(c.client, w.title),
    fact(c.year, w.year),
    fact(c.services, w.role.es),
    fact(c.stack, w.stack.join(", ")),
    ...(w.liveUrl ? [fact(c.site, w.liveUrl)] : []),
    fact(es.work.readTimeLabel, w.readingTime.es),
  ];

  const lines = [...head(`${w.title}: caso de diseño y desarrollo web`, w.summary.es, htmlPath), ...facts, ""];

  if (cs) {
    const headline = [cs.headlineLead?.es, cs.headline.es].filter(Boolean).map((t) => clean(t as string)).join(" ");
    lines.push(`*${clean(cs.kicker.es)}*`, "", `**${headline}**`, "", blocks(cs.intro.es), "");
    cs.chapters.forEach((ch, i) => lines.push(...chapterMarkdown(ch, i + 1)));
    lines.push(blocks(cs.closing.es), "");
    if (cs.thanks) lines.push(blocks(cs.thanks.es), "");
  } else {
    for (const s of w.sections) lines.push(`## ${clean(s.title.es)}`, "", blocks(s.body.es), "");
  }

  lines.push(`## ${c.ctaTitle}`, "", clean(c.ctaBody), "", ...contactLines(), "");

  const next = getNextWork(w.slug);
  if (next) lines.push(`${c.next}: [${next.title}](${caseUrl(next)})`, "");

  return { htmlPath, body: lines.join("\n") };
}

/**
 * The twin for a path under /md (`[]` is the home, `["work"]` the index,
 * `["work", slug]` a case), or null when that page has none.
 */
export function resolveMarkdown(path: string[]): MarkdownPage | null {
  const [first, slug, ...rest] = path;
  if (rest.length > 0) return null;
  if (first === undefined) return homeMarkdown();
  if (first !== "work") return null;
  if (slug === undefined) return workIndexMarkdown();
  const work = getWorkBySlug(slug);
  // Placeholder entries have an empty slug and no page of their own.
  return work?.slug ? caseMarkdown(work) : null;
}

/** Every twin path, for static generation. */
export function markdownPaths(): string[][] {
  return [[], ["work"], ...WORKS.filter((w) => w.slug).map((w) => ["work", w.slug])];
}
