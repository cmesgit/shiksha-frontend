import useTickerSlot from "../ticker/useTickerSlot";
import AnnouncementStack from "../ticker/AnnouncementStack";

/* The homepage ticker band (design_handoff_live_ticker Phase 4, slot 3).
 *
 * A real HomeSection, so an admin positions it with the same drag-reorder as
 * every other section rather than it living at a hardcoded index — see
 * content/migrations/0039 for why it also needs a HomeSectionOrder row.
 *
 * Renders NOTHING at all until the flag is on and the queue holds an item for
 * this slot. An empty band with a heading would be worse than no band: it
 * takes homepage space to say nothing, and it is what an admin sees before
 * they have added anything.
 *
 * 2026-11-22 restyle: the home band only now renders the stacked-card
 * "noticeboard" design (AnnouncementStack). The footer strip and the student
 * dashboard rail still use the original TickerCards paged grid — they were
 * out of scope for this pass.
 */
// The homepage hero stopped rendering the `hero` slot in the 2026-12 hero
// redesign, but admins still publish to it (7 live items on prod), so those
// notices were reaching nobody. They are folded into this band instead —
// home_band first, then any hero item not already in it.
const MAX_ITEMS = 8;

export default function TickerBand() {
  const { items: band } = useTickerSlot("home_band");
  const { items: hero } = useTickerSlot("hero");
  const seen = new Set();
  const items = [...band, ...hero]
    .filter((it) => it && !seen.has(it.id) && seen.add(it.id))
    .slice(0, MAX_ITEMS);
  if (!items.length) return null;

  return <AnnouncementStack items={items} />;
}
