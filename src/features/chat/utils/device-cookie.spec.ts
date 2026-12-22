import { beforeEach, describe, expect, it, vi } from 'vitest';

const cookieStore = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: vi.fn(async () => cookieStore) }));

import { ensureDeviceId, readDeviceId } from './device-cookie';

const ID = 'a'.repeat(32);

describe('device cookie', () => {
  beforeEach(() => vi.clearAllMocks());

  it('reads a well-formed device id and ignores anything else', async () => {
    cookieStore.get.mockReturnValueOnce({ value: ID }).mockReturnValueOnce({ value: 'not-an-id' }).mockReturnValueOnce(undefined);

    await expect(readDeviceId()).resolves.toBe(ID);
    await expect(readDeviceId()).resolves.toBeUndefined();
    await expect(readDeviceId()).resolves.toBeUndefined();
  });

  it('keeps an existing id', async () => {
    cookieStore.get.mockReturnValue({ value: ID });

    await expect(ensureDeviceId()).resolves.toBe(ID);
    expect(cookieStore.set).not.toHaveBeenCalled();
  });

  it('creates a random httpOnly id on the first message', async () => {
    cookieStore.get.mockReturnValue(undefined);

    const id = await ensureDeviceId();

    expect(id).toMatch(/^[a-f0-9]{32}$/);
    expect(cookieStore.set).toHaveBeenCalledWith('buyerDevice', id, expect.objectContaining({ httpOnly: true, sameSite: 'lax', path: '/' }));
  });
});
