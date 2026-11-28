// Organism: ResultsGrid — resultados reales y verificables. Solo compone molecules.
// Props: title, lead, results.
import { ResultCard } from "../molecules/ResultCard.js";

export function ResultsGrid({ title = "", lead = "", results = [] } = {}) {
  const cards = results.map((r) => ResultCard(r)).join("");
  return `<section class="results-grid" id="resultados">
    <h2 class="results-grid__title">${title}</h2>
    <p class="results-grid__lead">${lead}</p>
    <div class="results-grid__cards">${cards}</div>
  </section>`;
}
