// Molecule: ContactCta — llamada a contacto institucional. Solo compone atoms.
// Props: text, email, buttonLabel.
import { Button } from "../atoms/Button.js";

export function ContactCta({ text = "", email = "", buttonLabel = "" } = {}) {
  const btn = buttonLabel && email
    ? Button({ label: buttonLabel, href: `mailto:${email}`, variant: "primary", size: "lg" })
    : "";
  return `<div class="contact-cta">
    <p class="contact-cta__text">${text}</p>
    ${btn}
  </div>`;
}
