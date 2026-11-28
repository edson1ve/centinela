// Organism: Hero — portada. Solo compone molecules.
// Props: badge, title, text, stats.
import { StatStrip } from "../molecules/StatStrip.js";

export function Hero({ badge = "", title = "", text = "", stats = [] } = {}) {
  const badgeHtml = badge ? `<p class="hero__badge">${badge}</p>` : "";
  const strip = stats.length ? StatStrip({ stats }) : "";
  return `<section class="hero">
    ${badgeHtml}
    <h1 class="hero__title">${title}</h1>
    <p class="hero__text">${text}</p>
    ${strip}
  </section>`;
}
