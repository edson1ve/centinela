// Molecule: TimelineItem — un hito del hilo de un proyecto. Solo compone atoms.
// Props: version, author, text.
import { Badge } from "../atoms/Badge.js";

export function TimelineItem({ version = "", author = "", text = "" } = {}) {
  const badges = [version, author]
    .filter(Boolean)
    .map((t, i) => Badge({ text: t, variant: i === 0 ? "gold" : "neutral" }))
    .join(" ");
  return `<article class="timeline-item">
    <div class="timeline-item__badges">${badges}</div>
    <p class="timeline-item__text">${text}</p>
  </article>`;
}
