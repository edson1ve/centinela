// Molecule: PriceRow — una fila de la tabla financiera. Solo compone atoms.
// Props: concept, includes, cost, highlight (true marca la fila de total).
export function PriceRow({ concept = "", includes = "", cost = "", highlight = false } = {}) {
  const cls = highlight ? "price-row price-row--total" : "price-row";
  return `<tr class="${cls}">
    <td class="price-row__concept">${concept}</td>
    <td class="price-row__includes">${includes}</td>
    <td class="price-row__cost">${cost}</td>
  </tr>`;
}
