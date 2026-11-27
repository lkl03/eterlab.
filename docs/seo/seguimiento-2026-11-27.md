# Seguimiento SEO + GEO de eterlab. · 27.11.2026

Sitio: https://eterlab.co · Base: [auditoría del 13.11.2026](auditoria-eterlab-2026-11.md) y el PR lkl03/eterlab.#12, mergeado el 14.11.2026 · Evidencia: [`evidencia/seguimiento-2026-11-27/`](evidencia/seguimiento-2026-11-27/LEEME.md) · Prompts: [`geo-prompts-2026-11-27.csv`](geo-prompts-2026-11-27.csv)

Convención: **hecho** = medido hoy, con evidencia; **hipótesis** = interpretación por confirmar; **no medido** = sin acceso hoy, con cómo obtenerlo.

---

## Aviso: esta corrida quedó a medias

La tarea corrió sola, sin nadie frente a la compu, y **Claude in Chrome no conectó** (lo intenté tres veces). Sin la sesión de Luca no hubo forma de entrar a Search Console ni a Gemini y Claude en modo temporal/incógnito. El navegador integrado de la app sirvió para una sola búsqueda en Google, que salió con señales de otra región. Después pidió aprobación para google.com y no había nadie para darla. ChatGPT recibió el primer prompt, pero la pestaña se colgó con el panel oculto antes de que pudiera leer la respuesta.

Lo que sí se midió: **producción** (curl con Googlebot) y **Lighthouse**. Lo demás figura como "no medido", con cómo obtenerlo. Para completar la corrida alcanza con relanzarla con Chrome abierto y la extensión conectada.

---

## KPIs: línea base → ahora

| KPI | Línea base (13–14.11) | Ahora (27.11) | Delta | Estado |
|---|---|---|---|---|
| PR #12 en producción (robots, canonical, sitemap, llms.txt, JSON-LD) | rama sin mergear | todo en producción y estable | ✔ | hecho |
| robots.txt sin `/_next/`, con bots de IA explícitos | bloqueaba `/_next/` | `Allow: /`, solo `/api/` y `/admin` bloqueados; grupo GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, Google-Extended | ✔ | hecho |
| Canonical | único `eterlab.co` (en el PR) | `https://eterlab.co` en home, /work, JINETES y Lippia | = | hecho |
| Bloques JSON-LD (home · /work · caso) | 0 · 0 · 0 | 2 · 2 · 4 (Organization, WebSite + CreativeWork, BreadcrumbList) | +2 / +2 / +4 | hecho (JSON válido; Rich Results Test no corrido) |
| `/llms.txt` | 404 | 200, 3,6 KB, con ubicación y los 7 casos | ✔ | hecho |
| sitemap.xml | 7 páginas (lectura del 03.03) | 9 URL con `lastmod` reales (22.08 a 30.10) | +2 | hecho |
| URL indexadas (Search Console) | 4 de 9 | — | — | **no medido** |
| Última lectura del sitemap en Search Console | 03.03.2026 (reenviado el 14.11) | — | — | **no medido** |
| Clics / impresiones / CTR / posición (3 meses) | 39 / 465 / 8,4 % / 7 | — | — | **no medido** |
| Clics de consultas de categoría | 0 | — | — | **no medido** |
| Google `eterlab` | #2 (detrás de eterlab.com.ar) | no está en los orgánicos de una SERP no comparable (otra región, sin sesión, Google amplió a "eter"), pero **sí aparece en el AI Overview** como "estudio web y creativo… en Buenos Aires" | n/c | hecho parcial, no comparable |
| `site:eterlab.co` | ≈ 4 resultados | — | — | **no medido** |
| Top 10 en las 4 búsquedas de categoría | 0 de 4 | — | — | **no medido** |
| GEO marca (P01–P05, P16) | ChatGPT 11/11 · Gemini 9/11 · Claude 5/11 | — | — | **no medido** |
| GEO nombre solo (P01, P03, P04 ×2) | ChatGPT 6/6 · Gemini 5/6 · Claude 0/6 | — | — | **no medido** |
| GEO categoría y contratación (P06–P15) | 0/30 | — | — | **no medido** |
| Lighthouse móvil: home / JINETES / Lippia | 50 / 65 / 94 | 42 / 71 / 60 (reintento aislado de Lippia: 93) | −8 / +6 / ≈ | hecho, con mucho ruido (ver abajo) |
| Lighthouse desktop: home / JINETES / Lippia | 91 / 99 / 88 | 54 / 85 / 90 | −37 / −14 / +2 | hecho, con mucho ruido |
| Accesibilidad (todas) | 96 | 96 (sigue el contraste de color) | = | hecho |
| Redirect de `www` | 307 | 307 | = | hecho |

### Nota sobre Lighthouse

Los números de hoy **no sirven para medir un delta**. La primera serie completa falló (NO_FCP y un interstitial `chrome-error`) y la descarté. En la segunda, el desktop de la home dio FCP 2,3 s contra 0,4 s en la base y Lippia móvil dio 60, cuando un reintento aislado minutos después dio 93. En 3 corridas, la auditoría `robots-txt` salió en 0 aunque seis curl seguidos devolvieron 200 en 0,27 s con el archivo válido. Mi hipótesis es que la red o la CPU de esta máquina estaban cargadas (en la base ya había interferencia del antivirus con TLS). Lo que sí se mantiene con la base: **la home móvil sigue siendo la peor** (42–50), con LCP de 4,8–6,6 s, y en el hero no cambió nada. Para tener un dato confiable: PageSpeed Insights (servidores de Google) o 3 corridas locales tomando la mediana.

---

## Qué mejoró

1. **El PR #12 está en producción y no se rompió nada** (hecho). Revisé con Googlebot: robots.txt sin `/_next/` y con los bots de IA, canonical único en `eterlab.co`, metadata en español con "Buenos Aires" en la home, sitemap con las 9 URL y `lastmod` reales, y `/llms.txt` en 200. El header `Age` dice ~13,4 días, coherente con el deploy del 14.11.
2. **Datos estructurados donde antes no había ninguno** (hecho): 2 bloques en home y /work, 4 en cada caso. Todos son JSON válido, con los tipos esperados.
3. **Indicio de entidad en Google** (hecho parcial + hipótesis). En la única SERP que pude ver, el AI Overview de `eterlab` separa a eterlab.co de eter·lab y la describe bien: diseño web, productos digitales, identidad de marca, **Buenos Aires**, con eterlab.co como fuente. Hipótesis: la ubicación ahora explícita (título, footer, JSON-LD `PostalAddress`, `llms.txt`) ayuda a que Google la ubique. No tengo una medición equivalente en la base para compararla.

## Qué no mejoró (o no se sabe)

1. **Indexación y tráfico: no se sabe.** Lo más importante a 13 días del reenvío del sitemap (¿pasaron a indexadas las 5 URL que faltaban?) quedó sin medir porque no hubo acceso a Search Console. Hipótesis: 13 días puede ser poco para un sitio con pocos enlaces externos. "Descubierta: actualmente sin indexar" suele ser un tema de prioridad de rastreo más que técnico.
2. **Performance de la home en móvil: sin mejora** (hecho, con ruido). Sigue en 42–50, con el LCP atado al subtítulo del hero y al shader de three.js (A6 de la auditoría). Era esperable: el PR no tocó el hero.
3. **Categoría, autoridad y entidad en IA: sin datos nuevos.** No pude repetir la batería GEO. Hipótesis: aunque se mida, la visibilidad de categoría (0/30) no debería moverse todavía. La auditoría atribuye ese 0 a contenido (servicios, rubros) y a prueba de terceros (directorios, reseñas), y nada de eso cambió en el sitio. Además, `www` sigue redirigiendo con 307.

---

## Puntaje general (1–100)

**Ahora: 34/100** (base 30). Mismo método y pesos que el informe. Ojo: **dos de los cuatro componentes no se pudieron volver a medir y quedan con el valor de la base**.

| Componente | Peso | Base | Ahora | Por qué |
|---|---|---|---|---|
| Base técnica | 25 % | 15 | 19 | El PR está en producción y verificado (+). Indexación sin confirmar y home móvil sin mejora, así que no llega a los 20 estimados. |
| Marca y entidad | 25 % | 12 | 12 | GEO no medido y SERP no comparable. El AI Overview es un buen indicio, pero no alcanza para subir el puntaje. |
| Visibilidad de categoría | 35 % | 1 | 1 | No medido. Se arrastra de la base. |
| Autoridad externa | 15 % | 2 | 2 | No medido. No hay evidencia de perfiles ni reseñas nuevos. |
| **Total** | | **30** | **34** | |

---

## Próximos 3 pasos

1. **Completar esta medición con Chrome conectado** (S). Relanzar la tarea con Chrome abierto y la extensión Claude con sesión iniciada, o entrar a mano a Search Console › Páginas e Inspección de URLs. Si /work, lippia, bioprotece, kivnon-sas o dvlegales siguen en "Descubierta: actualmente sin indexar", volver a pedir indexación solo de esas. Ahí también salen la SERP comparable (`site:` y las 4 de categoría) y las 66 respuestas GEO.
2. **Diferir el shader del hero** (S–M, A6). Cargar el `<Canvas>` de three.js con `next/dynamic` (`ssr: false`) después del primer pintado y sacar el `opacity: 0` inicial del subtítulo que es el LCP. Es el único KPI técnico que sigue en rojo. Hace falta el OK de Luca porque cambia cómo entra la home.
3. **Empezar con lo que mueve categoría y autoridad** (M). Perfiles en Clutch, GoodFirms, Sortlist y DesignRush con los 7 casos, 3–5 reseñas de clientes y una primera página de servicios o por rubro (gastronomía con Lippia, estudios jurídicos con DV Legales). Sin eso, el 0/30 de categoría no tiene de dónde moverse. De paso, pasar el redirect de `www` a 308 en Vercel (B1).

---

## Método de esta corrida

- **Producción:** `curl` con User-Agent de Googlebot sobre robots.txt, sitemap.xml, /llms.txt, /, /work, /work/jinetes y /work/lippia (title, description, canonical, robots y bloques JSON-LD parseados). Además, 6 curl seguidos a robots.txt y el redirect de `www`.
- **Lighthouse 12:** Chrome headless local, `--only-categories=performance,accessibility,best-practices,seo`, móvil por defecto y `--preset=desktop`, una corrida por combinación, más un reintento aislado de Lippia móvil.
- **Search Console:** no medido (Claude in Chrome desconectado).
- **SERP:** 1 de 6 búsquedas, en el navegador integrado sin sesión. No es comparable con la base.
- **GEO:** no medido. El CSV tiene las 66 filas con `estado = no medido`, con las mismas columnas que el CSV base.
- No se tocó código, producción, variables de entorno ni Vercel, ni se usaron datos del `/admin`.
