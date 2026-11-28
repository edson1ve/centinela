// Molecule: ResultCard — tarjeta de resultado verificable. Solo compone atoms.
// Props: stat {value, label}, title, text.
import { Stat } from "../atoms/Stat.js";

export function ResultCard({ stat = {}, title = "", text = "" } = {}) {
  return `<article class="result-card">
    ${Stat({ value: stat.value, label: stat.label })}
    <h3 class="result-card__title">${title}</h3>
    <p class="result-card__text">${text}</p>
  </article>`;
}
