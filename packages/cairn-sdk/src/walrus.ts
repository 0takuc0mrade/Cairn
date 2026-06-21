import { DEFAULT_WALRUS_AGGREGATOR_URL, DEFAULT_WALRUS_PUBLISHER_URL } from './constants.js'
import { sha256Hex, stableJson } from './evidence.js'
import type { EvidenceBundle, WalrusReference } from './types.js'

interface WalrusStoreResponse {
  newlyCreated?: {
    blobObject?: {
      id?: string
      blobId?: string
    }
  }
  alreadyCertified?: {
    blobId?: string
  }
}

export interface WalrusStoreOptions {
  publisherUrl?: string
  aggregatorUrl?: string
  fetch?: typeof fetch
  crypto?: Crypto
  attempts?: number
}

export async function storeEvidenceOnWalrus(
  bundle: EvidenceBundle,
  options: WalrusStoreOptions = {},
): Promise<WalrusReference> {
  const fetchApi = options.fetch ?? fetch
  const publisherUrl = options.publisherUrl ?? DEFAULT_WALRUS_PUBLISHER_URL
  const aggregatorUrl = options.aggregatorUrl ?? DEFAULT_WALRUS_AGGREGATOR_URL
  const body = stableJson(bundle)
  const digest = await sha256Hex(body, options.crypto)

  const response = await fetchApi(`${publisherUrl}/v1/blobs?epochs=3&deletable=true`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body,
  })

  if (!response.ok) {
    throw new Error(`Walrus store failed: ${response.status} ${response.statusText}`)
  }

  const json = (await response.json()) as WalrusStoreResponse
  const blobId = json.newlyCreated?.blobObject?.blobId ?? json.alreadyCertified?.blobId
  if (!blobId) throw new Error('Walrus store response did not include a blob ID')

  await waitForWalrusRead(blobId, {
    aggregatorUrl,
    fetch: fetchApi,
    attempts: options.attempts,
  })

  return {
    blobId,
    blobObjectId: json.newlyCreated?.blobObject?.id,
    aggregatorUrl: `${aggregatorUrl}/v1/blobs/${blobId}`,
    publisherUrl,
    digest,
  }
}

export async function waitForWalrusRead(
  blobId: string,
  options: Pick<WalrusStoreOptions, 'aggregatorUrl' | 'attempts' | 'fetch'> = {},
): Promise<void> {
  const fetchApi = options.fetch ?? fetch
  const aggregatorUrl = options.aggregatorUrl ?? DEFAULT_WALRUS_AGGREGATOR_URL
  const attempts = options.attempts ?? 5
  let lastError: unknown

  for (let index = 0; index < attempts; index += 1) {
    try {
      const response = await fetchApi(`${aggregatorUrl}/v1/blobs/${blobId}`, {
        method: 'GET',
        cache: 'no-store',
      })
      if (response.ok) return
      lastError = new Error(`Walrus read returned ${response.status}`)
    } catch (error) {
      lastError = error
    }

    await delay(500 * 2 ** index)
  }

  throw lastError instanceof Error ? lastError : new Error('Walrus evidence did not become readable')
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
