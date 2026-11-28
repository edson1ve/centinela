// Atom: Heading — solo props. Titular de seccion con su bajada opcional.
// Props: title, lead.
export function Heading({ title = "", lead = "" } = {}) {
  const leadHtml = lead ? `<p class="heading__lead">${lead}</p>` : "";
  return `<div class="heading">
    <h2 class="heading__title">${title}</h2>
    ${leadHtml}
  </div>`;
}
