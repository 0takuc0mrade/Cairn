import { WALRUS_AGGREGATOR_URL, WALRUS_PUBLISHER_URL } from './constants';
import { sha256Hex, stableJson } from './evidence';
import type { EvidenceBundle, WalrusReference } from './types';

interface WalrusStoreResponse {
  newlyCreated?: {
    blobObject?: {
      id?: string;
      blobId?: string;
    };
  };
  alreadyCertified?: {
    blobId?: string;
  };
}

export async function storeEvidenceOnWalrus(bundle: EvidenceBundle): Promise<WalrusReference> {
  const body = stableJson(bundle);
  const digest = await sha256Hex(body);

  const response = await fetch(`${WALRUS_PUBLISHER_URL}/v1/blobs?epochs=3&deletable=true`, {
    method: 'PUT',
    headers: {
      'content-type': 'application/json'
    },
    body
  });

  if (!response.ok) {
    throw new Error(`Walrus store failed: ${response.status} ${response.statusText}`);
  }

  const json = (await response.json()) as WalrusStoreResponse;
  const blobId = json.newlyCreated?.blobObject?.blobId ?? json.alreadyCertified?.blobId;

  if (!blobId) {
    throw new Error('Walrus store response did not include a blob ID');
  }

  await waitForWalrusRead(blobId);

  return {
    blobId,
    blobObjectId: json.newlyCreated?.blobObject?.id,
    aggregatorUrl: `${WALRUS_AGGREGATOR_URL}/v1/blobs/${blobId}`,
    publisherUrl: WALRUS_PUBLISHER_URL,
    digest
  };
}

export async function waitForWalrusRead(blobId: string, attempts = 5): Promise<void> {
  let lastError: unknown;

  for (let index = 0; index < attempts; index += 1) {
    try {
      const response = await fetch(`${WALRUS_AGGREGATOR_URL}/v1/blobs/${blobId}`, {
        method: 'GET',
        cache: 'no-store'
      });

      if (response.ok) return;
      lastError = new Error(`Walrus read returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    await delay(500 * 2 ** index);
  }

  throw lastError instanceof Error ? lastError : new Error('Walrus evidence did not become readable');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
