// Molecule: RoleCard — tarjeta de un miembro del panel. Solo compone atoms.
// Props: badge, badgeVariant, name, provider, text.
import { Badge } from "../atoms/Badge.js";

export function RoleCard({ badge = "", badgeVariant = "neutral", name = "", provider = "", text = "" } = {}) {
  const badgeHtml = badge ? Badge({ text: badge, variant: badgeVariant }) : "";
  const providerHtml = provider ? `<p class="role-card__provider">${provider}</p>` : "";
  return `<article class="role-card">
    ${badgeHtml}
    <h3 class="role-card__name">${name}</h3>
    ${providerHtml}
    <p class="role-card__text">${text}</p>
  </article>`;
}
