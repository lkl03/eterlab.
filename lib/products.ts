// eterlab's own products, as listed in the home page's "proyectos." section.
// Shared by /llms.txt and the markdown twins so the two can't drift apart.
import { COPY } from "./i18n";

const cards = COPY.es.projects.cards;

export const PRODUCTS = [
  { name: "promptea.me", url: "https://promptea.me", badge: cards.promptea.badge, desc: cards.promptea.desc },
  { name: "moonlight web designs", url: "https://moonlightwebdesigns.com/", badge: cards.moonlight.badge, desc: cards.moonlight.desc },
  { name: "nodo", url: "https://nodoar.app", badge: cards.nodo.badge, desc: cards.nodo.desc },
] as const;
