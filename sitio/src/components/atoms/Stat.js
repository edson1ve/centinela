// Atom: Stat — solo props. Una cifra con su etiqueta.
// Props: value, label. Value vacio muestra un guion: nunca inventa una cifra.
export function Stat({ value = "", label = "" } = {}) {
  const shown = value === "" || value === null || value === undefined ? "—" : value;
  return `<div class="stat">
    <span class="stat__value">${shown}</span>
    <span class="stat__label">${label}</span>
  </div>`;
}
