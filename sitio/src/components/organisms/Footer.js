// Organism: Footer — pie del sitio con creditos de la casa. Solo compone molecules.
// Props: credits, note, extraLines.
import { CreditsBlock } from "../molecules/CreditsBlock.js";

export function Footer({ credits = {}, note = "", extraLines = [] } = {}) {
  const extras = extraLines.map((l) => `<p class="site-footer__line">${l}</p>`).join("");
  const noteHtml = note ? `<p class="site-footer__note">${note}</p>` : "";
  return `<footer class="site-footer">
    <div class="site-footer__inner">
      ${CreditsBlock(credits)}
      ${extras}
      ${noteHtml}
    </div>
  </footer>`;
}
