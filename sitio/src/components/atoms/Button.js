// Atom: Button — solo props. Accion o enlace con apariencia de boton.
// Props: label, variant (primary|ghost), size (sm|md|lg), href.
// Si href viene, renderiza un enlace con la misma clase.
export function Button({ label = "", variant = "primary", size = "md", href = "" } = {}) {
  const cls = `btn btn--${variant} btn--${size}`;
  if (href) return `<a class="${cls}" href="${href}">${label}</a>`;
  return `<button class="${cls}" type="button">${label}</button>`;
}
