import { describe, expect, it } from 'vitest';

import { mentionsMoney } from './mentions-money';

describe('mentionsMoney', () => {
  it.each([
    '$5,000', '5000$', '5 000 USD', 'pays 7.5k dollars', 'USD 9,500', '9500 lari', '9500₾', '€300', '9500 ლარი', '9500 ლარად', '5000 დოლარს', '9500 лари',
    '5000 долларов', 'Saturday 11:00, buyer offers 5,000 GEL', '5000 ევრო', '5к евро',
  ])('finds an amount of money in "%s"', (text) => expect(mentionsMoney(text)).toBe(true));

  it.each([
    'Saturday 11:00', 'Saturday, 27 December 2026, 15:00', 'ხვალ 15:00', 'завтра в 15:00', 'Honda Fit 2013, 140,000 km', 'Is it cleared for customs in lari?',
    'Was the belt changed at 100,000 km?', 'Is it Euro 5?', '',
  ])('leaves "%s" alone', (text) => expect(mentionsMoney(text)).toBe(false));
});
