import { describe, expect, it } from 'vitest';

import { currenciesNamed } from './currencies-named';

describe('currenciesNamed', () => {
  it.each([
    ['$9,500', ['USD']], ['9500 dollars', ['USD']], ['9500USD', ['USD']], ['9500 долларов', ['USD']], ['9500 დოლარს მოგცემ', ['USD']],
    ['9500 lari', ['GEL']], ['9500GEL', ['GEL']], ['25 000₾', ['GEL']], ['9500 лари', ['GEL']], ['9500 ლარად', ['GEL']],
    ['€8,000', ['EUR']], ['8000 euro', ['EUR']], ['8000 евро', ['EUR']], ['8000 ევრო', ['EUR']],
    ['500 000 рублей', ['other']], ['£7,000', ['other']],
    ['25,000 lari, so about 9,200 dollars', ['USD', 'GEL']],
  ])('finds the currency in "%s"', (text, currencies) => expect(currenciesNamed(text)).toEqual(currencies));

  it.each(['I offer 9500', 'Is it Euro 5?', 'Это Евро-5?', 'ევრო 5 არის?', 'Привезли из Европы?', 'ევროპიდან ჩამოყვანილია?', 'Is Hilaria the owner?', ''])(
    'names none in "%s"', (text) => expect(currenciesNamed(text)).toEqual([]),
  );
});
