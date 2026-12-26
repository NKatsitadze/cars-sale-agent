import { describe, expect, it } from 'vitest';

import { checkViewingTime } from './check-viewing-time';

describe('checkViewingTime', () => {
  it('accepts a day and time', () => expect(checkViewingTime('Saturday 27 December, 11:00')).toBeNull());
  it('refuses one that carries an offer', () => expect(checkViewingTime('Saturday 11:00 for 5000 USD')).toMatchObject({ result: 'only_a_time' }));
});
