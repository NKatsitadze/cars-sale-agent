import { ObjectId } from 'mongodb';
import { describe, expect, it } from 'vitest';

import { toPublicUser } from './to-public-user';

describe('toPublicUser', () => {
  it('keeps only the id, name and role (no Telegram ids)', () => {
    const id = new ObjectId();
    const date = new Date();

    expect(toPublicUser({ _id: id, name: 'Nika', role: 'user', telegramUserId: 42, telegramChatId: 7, createdAt: date, updatedAt: date })).toEqual({
      id: id.toString(),
      name: 'Nika',
      role: 'user',
    });
  });
});
