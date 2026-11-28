// Organism: PanelGrid — el panel interdisciplinario y sus principios.
// Solo compone molecules; el titular y los principios llegan por props.
// Props: title, lead, roles, principlesTitle, principles.
import { RoleCard } from "../molecules/RoleCard.js";

export function PanelGrid({ title = "", lead = "", roles = [], principlesTitle = "", principles = [] } = {}) {
  const cards = roles.map((r) => RoleCard(r)).join("");
  const items = principles.map((p) => `<li class="panel-grid__principle">${p}</li>`).join("");
  const principlesHtml = principles.length
    ? `<h3 class="panel-grid__subtitle">${principlesTitle}</h3><ul class="panel-grid__principles">${items}</ul>`
    : "";
  return `<section class="panel-grid" id="metodo">
    <h2 class="panel-grid__title">${title}</h2>
    <p class="panel-grid__lead">${lead}</p>
    <div class="panel-grid__cards">${cards}</div>
    ${principlesHtml}
  </section>`;
}
