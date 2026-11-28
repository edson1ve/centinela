// Molecule: CreditsBlock — bloque de creditos de la casa. Solo compone atoms.
// Props: authorLine, licenseText, licenseVariant.
import { Badge } from "../atoms/Badge.js";

export function CreditsBlock({ authorLine = "", licenseText = "", licenseVariant = "gold" } = {}) {
  const badge = licenseText ? Badge({ text: licenseText, variant: licenseVariant }) : "";
  return `<div class="credits-block">
    <span class="credits-block__author">${authorLine}</span>
    ${badge}
  </div>`;
}
