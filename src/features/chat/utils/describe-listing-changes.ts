import { FLAWS_CHANGE_NOTE, PRICE_CHANGE_NOTE } from '@/features/chat/constants/chat';
import { type ListingChanges } from '@/features/chat/types/chat';

/** How each part of a fact sheet starts (see build-fact-sheet) and what the agent is told it is. */
const PARTS = [
  ['Car: ', 'the car name'],
  ['Asking price: ', 'the asking price'],
  ['Mileage: ', 'the basics (mileage, fuel, gearbox and so on)'],
  ['Deal type: ', 'the deal type'],
  ['Highlights:', 'the highlights'],
  ['Known flaws', 'the known flaws'],
  ["Seller's answers:", "the seller's answers"],
  ['Viewing times: ', 'the viewing times'],
  ['Viewing area: ', 'the viewing area'],
  ['Trades: ', 'the trade rules'],
] as const;

const UPDATED_LINE = 'Last updated by the seller: ';

/** The sheet's text under each part's name; list lines belong to the part above them. */
function partsOf(factSheet: string): Map<string, string> {
  const parts = new Map<string, string>();
  let current: string = PARTS[0][1];
  for (const line of factSheet.split('\n')) {
    if (line.startsWith(UPDATED_LINE)) continue;
    current = PARTS.find(([start]) => line.startsWith(start))?.[1] ?? current;
    parts.set(current, `${parts.get(current) ?? ''}${line}\n`);
  }
  return parts;
}

/**
 * The note for the agent when the seller edited the car during a chat: which parts of its fact sheet are different now.
 * Null when nothing is (a newer "last updated" date alone is no change). A change of only the minimum can't show here,
 * because no fact sheet contains it.
 */
export function describeListingChanges(before: string, after: string): ListingChanges | null {
  const old = partsOf(before);
  const now = partsOf(after);
  const changed = PARTS.map(([, name]) => name).filter((name) => old.get(name) !== now.get(name));
  if (changed.length === 0) return null;

  const flawsChanged = changed.includes('the known flaws');
  const note = [
    `(Note from the page, not the buyer's words: the listing above is newer than your earlier replies. Changed: ${changed.join(', ')}.`,
    'Answer from the listing as it is now, even where you said something else before, and mention a change only when it matters to this buyer.',
    ...(changed.includes('the asking price') ? [PRICE_CHANGE_NOTE] : []),
    ...(flawsChanged ? [FLAWS_CHANGE_NOTE] : []),
  ].join(' ');
  return { note: `${note})`, flawsChanged };
}
