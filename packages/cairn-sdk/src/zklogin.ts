import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519'
import {
  decodeJwt,
  genAddressSeed,
  generateNonce,
  generateRandomness,
  getExtendedEphemeralPublicKey,
  getZkLoginSignature,
  jwtToAddress,
  type ZkLoginSignatureInputs,
} from '@mysten/sui/zklogin'

export interface ZkLoginEpochClient {
  getLatestSuiSystemState(): Promise<{ epoch: string | number }>
}

export interface BeginGoogleZkLoginInput {
  client: ZkLoginEpochClient
  googleClientId: string
  redirectUrl: string
  epochOffset?: number
  state?: string
  scopes?: string[]
  prompt?: 'none' | 'consent' | 'select_account'
}

export interface ZkLoginStart {
  provider: 'google'
  authorizationUrl: string
  ephemeralSecretKey: string
  maxEpoch: number
  randomness: string
  nonce: string
  createdAt: string
}

export type ZkLoginDecodedJwt = ReturnType<typeof decodeJwt>

export interface CompleteZkLoginInput {
  jwt: string
  salt: string | bigint
  ephemeralSecretKey: string
  maxEpoch: number
  randomness: string
  legacyAddress?: boolean
}

export interface ZkLoginSession {
  provider: 'google'
  address: string
  jwt: string
  decodedJwt: ZkLoginDecodedJwt
  salt: string
  ephemeralSecretKey: string
  maxEpoch: number
  randomness: string
  legacyAddress: boolean
}

export type PartialZkLoginProof = Omit<ZkLoginSignatureInputs, 'addressSeed'> & {
  addressSeed?: string
}

export interface FetchZkLoginProofInput {
  proverUrl: string
  jwt: string
  salt: string | bigint
  ephemeralSecretKey: string
  maxEpoch: number
  randomness: string
  keyClaimName?: 'sub'
  fetch?: typeof fetch
}

export interface CreateZkLoginSignatureInput {
  jwt: string
  salt: string | bigint
  maxEpoch: number
  proof: PartialZkLoginProof
  userSignature: string
  keyClaimName?: 'sub'
}

export interface SignZkLoginTransactionBytesInput {
  transactionBytes: Uint8Array
  session: ZkLoginSession
  proof: PartialZkLoginProof
}

export async function beginGoogleZkLogin(input: BeginGoogleZkLoginInput): Promise<ZkLoginStart> {
  const epochOffset = input.epochOffset ?? 2
  const systemState = await input.client.getLatestSuiSystemState()
  const currentEpoch = Number(systemState.epoch)

  if (!Number.isFinite(currentEpoch)) {
    throw new Error(`Invalid Sui epoch returned by client: ${systemState.epoch}`)
  }

  const ephemeralKeypair = Ed25519Keypair.generate()
  const maxEpoch = currentEpoch + epochOffset
  const randomness = generateRandomness()
  const nonce = generateNonce(ephemeralKeypair.getPublicKey(), maxEpoch, randomness)

  return {
    provider: 'google',
    authorizationUrl: createGoogleZkLoginUrl({
      clientId: input.googleClientId,
      redirectUrl: input.redirectUrl,
      nonce,
      state: input.state,
      scopes: input.scopes,
      prompt: input.prompt,
    }),
    ephemeralSecretKey: ephemeralKeypair.getSecretKey(),
    maxEpoch,
    randomness,
    nonce,
    createdAt: new Date().toISOString(),
  }
}

export function createGoogleZkLoginUrl(input: {
  clientId: string
  redirectUrl: string
  nonce: string
  state?: string
  scopes?: string[]
  prompt?: 'none' | 'consent' | 'select_account'
}): string {
  if (!input.clientId) throw new Error('Missing Google OAuth client ID')
  if (!input.redirectUrl) throw new Error('Missing Google OAuth redirect URL')
  if (!input.nonce) throw new Error('Missing zkLogin nonce')

  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.searchParams.set('client_id', input.clientId)
  url.searchParams.set('response_type', 'id_token')
  url.searchParams.set('redirect_uri', input.redirectUrl)
  url.searchParams.set('scope', (input.scopes ?? ['openid']).join(' '))
  url.searchParams.set('nonce', input.nonce)
  if (input.state) url.searchParams.set('state', input.state)
  if (input.prompt) url.searchParams.set('prompt', input.prompt)
  return url.toString()
}

export function completeZkLogin(input: CompleteZkLoginInput): ZkLoginSession {
  const salt = normalizeZkLoginSalt(input.salt)
  const legacyAddress = input.legacyAddress ?? false
  const decodedJwt = decodeJwt(input.jwt)
  const address = jwtToAddress(input.jwt, salt, legacyAddress)

  Ed25519Keypair.fromSecretKey(input.ephemeralSecretKey)

  return {
    provider: 'google',
    address,
    jwt: input.jwt,
    decodedJwt,
    salt,
    ephemeralSecretKey: input.ephemeralSecretKey,
    maxEpoch: input.maxEpoch,
    randomness: input.randomness,
    legacyAddress,
  }
}

export async function fetchZkLoginProof(input: FetchZkLoginProofInput): Promise<PartialZkLoginProof> {
  if (!input.proverUrl) throw new Error('Missing zkLogin prover URL')

  const keypair = Ed25519Keypair.fromSecretKey(input.ephemeralSecretKey)
  const requestFetch = input.fetch ?? fetch
  const response = await requestFetch(input.proverUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      jwt: input.jwt,
      extendedEphemeralPublicKey: getExtendedEphemeralPublicKey(keypair.getPublicKey()),
      maxEpoch: input.maxEpoch,
      jwtRandomness: input.randomness,
      salt: normalizeZkLoginSalt(input.salt),
      keyClaimName: input.keyClaimName ?? 'sub',
    }),
  })

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    throw new Error(`zkLogin prover request failed (${response.status}): ${body || response.statusText}`)
  }

  return (await response.json()) as PartialZkLoginProof
}

export function createZkLoginSignature(input: CreateZkLoginSignatureInput): {
  addressSeed: string
  signature: string
} {
  const decodedJwt = decodeJwt(input.jwt)
  const claimName = input.keyClaimName ?? 'sub'
  const addressSeed = genAddressSeed(
    BigInt(normalizeZkLoginSalt(input.salt)),
    claimName,
    decodedJwt.sub,
    decodedJwt.aud,
  ).toString()

  return {
    addressSeed,
    signature: getZkLoginSignature({
      inputs: {
        ...input.proof,
        addressSeed,
      },
      maxEpoch: input.maxEpoch,
      userSignature: input.userSignature,
    }),
  }
}

export async function signZkLoginTransactionBytes(input: SignZkLoginTransactionBytesInput): Promise<{
  bytes: string
  userSignature: string
  zkLoginSignature: string
  addressSeed: string
}> {
  const keypair = Ed25519Keypair.fromSecretKey(input.session.ephemeralSecretKey)
  const signed = await keypair.signTransaction(input.transactionBytes)
  const { addressSeed, signature } = createZkLoginSignature({
    jwt: input.session.jwt,
    salt: input.session.salt,
    maxEpoch: input.session.maxEpoch,
    proof: input.proof,
    userSignature: signed.signature,
  })

  return {
    bytes: signed.bytes,
    userSignature: signed.signature,
    zkLoginSignature: signature,
    addressSeed,
  }
}

export function normalizeZkLoginSalt(salt: string | bigint): string {
  const value = BigInt(salt)
  if (value < 0n) throw new Error('zkLogin salt must be positive')
  if (value >= 2n ** 128n) throw new Error('zkLogin salt must fit in 16 bytes')
  return value.toString()
}
