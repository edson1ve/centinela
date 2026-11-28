// Organism: CaseTimeline — el caso en vivo y su hilo de versiones.
// Solo compone molecules.
// Props: title, intro, statusTitle, statusText, items.
import { TimelineItem } from "../molecules/TimelineItem.js";

export function CaseTimeline({ title = "", intro = "", statusTitle = "", statusText = "", items = [] } = {}) {
  const entries = items.map((i) => TimelineItem(i)).join("");
  return `<section class="case-timeline" id="caso">
    <h2 class="case-timeline__title">${title}</h2>
    <p class="case-timeline__intro">${intro}</p>
    <div class="case-timeline__status">
      <h3 class="case-timeline__status-title">${statusTitle}</h3>
      <p class="case-timeline__status-text">${statusText}</p>
    </div>
    ${entries}
  </section>`;
}
