// Organism: PricingSection — la oferta con su tabla financiera y condiciones.
// Solo compone molecules.
// Props: title, lead, rows, conditionsTitle, conditions, cta.
import { PriceRow } from "../molecules/PriceRow.js";
import { ContactCta } from "../molecules/ContactCta.js";

export function PricingSection({ title = "", lead = "", rows = [], conditionsTitle = "", conditions = [], cta = {} } = {}) {
  const body = rows.map((r) => PriceRow(r)).join("");
  const items = conditions.map((c) => `<li class="pricing__condition">${c}</li>`).join("");
  return `<section class="pricing" id="oferta">
    <h2 class="pricing__title">${title}</h2>
    <p class="pricing__lead">${lead}</p>
    <div class="pricing__table-wrap">
      <table class="pricing__table">
        <thead>
          <tr><th>Concepto</th><th>Qué incluye</th><th>Coste</th></tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <h3 class="pricing__subtitle">${conditionsTitle}</h3>
    <ul class="pricing__conditions">${items}</ul>
    ${ContactCta(cta)}
  </section>`;
}
