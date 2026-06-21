import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WALRUS_AGGREGATOR_URL } from '../lib/constants';
import { waitForWalrusRead } from '../lib/walrus';

describe('Walrus read retry', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('retries until a just-written blob is readable', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchMock);

    const promise = waitForWalrusRead('demo-blob', 2);
    await vi.advanceTimersByTimeAsync(500);
    await expect(promise).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledWith(`${WALRUS_AGGREGATOR_URL}/v1/blobs/demo-blob`, {
      method: 'GET',
      cache: 'no-store'
    });
  });
});
