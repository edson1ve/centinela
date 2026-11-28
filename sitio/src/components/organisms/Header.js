// Organism: Header — cabecera del sitio. Solo compone molecules.
// Props: brand, tagline, nav.
import { SiteNav } from "../molecules/SiteNav.js";

export function Header({ brand = "", tagline = "", nav = {} } = {}) {
  return `<header class="site-header">
    <div class="site-header__inner">
      <div class="site-header__brand">
        <span class="site-header__name">${brand}</span>
        <span class="site-header__tagline">${tagline}</span>
      </div>
      ${SiteNav(nav)}
    </div>
  </header>`;
}
