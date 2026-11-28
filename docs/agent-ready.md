# eterlab.co para agentes de IA

Qué sirve el sitio a los agentes de IA y cómo comprobarlo. Medido con [Promptea Agent-Ready](https://www.promptea.me/es/agent-ready): **59/100 el 28/11/2026, antes de este cambio**. Con todo desplegado se esperan **87/100**.

## Qué se sirve

| Qué | Dónde | Código |
|---|---|---|
| Gemelo markdown de cada página | `/index.md`, `/work.md`, `/work/<slug>.md` | `lib/markdown.ts`, `app/md/[[...path]]/route.ts`, rewrites en `next.config.ts` |
| Markdown en la misma URL si el pedido trae `Accept: text/markdown` (`?format=html` lo desactiva) | `/`, `/work`, `/work/<slug>` | `proxy.ts`, `lib/negotiate.ts` |
| El HTML anuncia su gemelo | `<link rel="alternate" type="text/markdown">` | `alternates.types` en `app/layout.tsx`, `app/work/layout.tsx`, `app/work/[slug]/page.tsx` |
| Cabecera `Link` en cada página: sitemap, llms.txt y el gemelo | cabecera HTTP | `proxy.ts` |
| Content Signals: `search=yes, ai-input=yes, ai-train=yes` | `/robots.txt` | `lib/robots.ts`, `app/robots.txt/route.ts` |
| El formulario de contacto, descripto como herramienta WebMCP (`contact_eterlab`) | `<form toolname>` en la home | `components/sections/ContactSection.tsx` |
| Los gemelos listados en llms.txt | `/llms.txt` | `app/llms.txt/route.ts` |

Los gemelos salen de los mismos datos que el HTML (`lib/i18n.ts`, `lib/work.ts`, `lib/products.ts`). Un caso nuevo en `lib/work.ts` tiene gemelo sin tocar nada más. Van en español, el idioma en que se renderizan las páginas.

## Decisiones del dueño (28/11/2026)

- **`ai-train=yes`**, igual que las reglas de robots.txt, que ya dejan pasar a GPTBot, ClaudeBot y Google-Extended.
- **Sin API pública.** `/api/contact` solo recibe el formulario y `/api/admin/*` es privada. Por eso el catálogo de API, OpenAPI y el servidor MCP no aplican (12 pts). Tampoco hay índice de skills (1 pt), porque no hay ninguna skill para publicar.
- **WebMCP sin `toolautosubmit`.** Un agente de navegador puede completar el formulario, pero la persona sigue siendo la que aprieta «enviar».

## Cómo comprobarlo

```bash
npm run build && npx next start -p 3107
npm run check:agent-ready -- http://localhost:3107   # 17 chequeos
npm run check:agent-ready -- https://eterlab.co      # después del deploy
```

Para Vercel hay dos lecciones que salen de Promptea. La cabecera `Vary: Accept` va en la ruta del gemelo, porque si la pone el proxy sobre un rewrite se pierde. Y robots.txt se sirve desde una ruta, porque `MetadataRoute.Robots` no admite la línea `Content-Signal`.
