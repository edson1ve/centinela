// Molecule: StatStrip — fila de cifras. Solo compone atoms.
// Props: stats [{value, label}].
import { Stat } from "../atoms/Stat.js";

export function StatStrip({ stats = [] } = {}) {
  const items = stats.map((s) => Stat({ value: s.value, label: s.label })).join("");
  return `<div class="stat-strip">${items}</div>`;
}
