// Molecule: SiteNav — navegacion del sitio. Solo compone atoms.
// Props: items [{label, href}], cta {label, href}.
import { Button } from "../atoms/Button.js";

export function SiteNav({ items = [], cta = null } = {}) {
  const links = items
    .map((item) => `<a class="site-nav__link" href="${item.href}">${item.label}</a>`)
    .join("");
  const ctaHtml = cta ? Button({ label: cta.label, href: cta.href, variant: "ghost", size: "sm" }) : "";
  return `<nav class="site-nav">${links}${ctaHtml}</nav>`;
}
