// Atom: Badge — solo props. Etiqueta corta de estado, rol o fuente.
// Props: text, variant (neutral|ok|warn|error|gold).
export function Badge({ text = "", variant = "neutral" } = {}) {
  return `<span class="badge badge--${variant}">${text}</span>`;
}
