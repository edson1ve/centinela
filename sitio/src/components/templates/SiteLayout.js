// Template: SiteLayout — layout del sitio publico. Solo compone organisms.
// Sin contenido real propio: todo el texto llega por props desde la page.
// Props: brand, tagline, nav, hero, panel, caso, resultados, oferta, credits, footerNote, footerLines.
import { Header } from "../organisms/Header.js";
import { Hero } from "../organisms/Hero.js";
import { PanelGrid } from "../organisms/PanelGrid.js";
import { CaseTimeline } from "../organisms/CaseTimeline.js";
import { ResultsGrid } from "../organisms/ResultsGrid.js";
import { PricingSection } from "../organisms/PricingSection.js";
import { Footer } from "../organisms/Footer.js";

export function SiteLayout({
  brand = "",
  tagline = "",
  nav = {},
  hero = {},
  panel = {},
  caso = {},
  resultados = {},
  oferta = {},
  credits = {},
  footerNote = "",
  footerLines = [],
} = {}) {
  return `
  ${Header({ brand, tagline, nav })}
  <main class="layout-main">
    ${Hero(hero)}
    ${PanelGrid(panel)}
    ${CaseTimeline(caso)}
    ${ResultsGrid(resultados)}
    ${PricingSection(oferta)}
  </main>
  ${Footer({ credits, note: footerNote, extraLines: footerLines })}`;
}
