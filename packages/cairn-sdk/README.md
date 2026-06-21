# `@cairn/sdk`

TypeScript SDK for Cairn, the verifiable policy and memory layer for autonomous financial agents on Sui.

```bash
pnpm add @cairn/sdk @mysten/sui
```

## Basic Usage

```ts
import { CairnClient, demoInvoices, demoPolicy } from '@cairn/sdk'

const cairn = new CairnClient({
  packageId: '0x6f73fd1337725578aabcaa41f3c357f0fb85be465351303e225759a0b2d70fad',
})

const policy = {
  ...demoPolicy,
  owner: walletAddress,
  agent: walletAddress,
  approver: walletAddress,
}

const created = await cairn.createPolicy({
  signAndExecute,
  policy,
  owner: walletAddress,
})

const prepared = await cairn.preparePayment({
  signAndExecute,
  policyObjectId: created.objectId!,
  policy,
  invoice: demoInvoices[0],
  owner: walletAddress,
})

if (prepared.status === 'allowed') {
  await cairn.executeAllowedPayment({
    signAndExecute,
    policyObjectId: created.objectId!,
    intentObjectId: prepared.intentObjectId,
    invoice: prepared.invoice,
    evidence: prepared.evidence,
    owner: walletAddress,
  })
}
```

## What the SDK Does

- Evaluates a payment request against a local policy snapshot.
- Stores the evidence bundle on Walrus.
- Builds Sui transactions for policy creation, intent recording, allowed execution, and approval-gated execution.
- Returns object IDs, transaction digests, and Walrus blob references for the audit trail.
- Provides zkLogin helpers for Google OAuth nonce generation, address derivation, prover requests, and transaction signature serialization.

## zkLogin

```ts
import { beginGoogleZkLogin, completeZkLogin } from '@cairn/sdk'

const start = await beginGoogleZkLogin({
  client: suiClient,
  googleClientId: process.env.NEXT_PUBLIC_ZKLOGIN_GOOGLE_CLIENT_ID!,
  redirectUrl: 'http://localhost:3000/demo',
})

sessionStorage.setItem('cairn.zklogin.pending', JSON.stringify(start))
window.location.assign(start.authorizationUrl)

// After Google redirects back with an id_token:
const session = completeZkLogin({
  jwt,
  salt,
  ephemeralSecretKey: start.ephemeralSecretKey,
  maxEpoch: start.maxEpoch,
  randomness: start.randomness,
})

console.log(session.address)
```

Executing transactions from a zkLogin address also requires a prover response. Use `fetchZkLoginProof` and `signZkLoginTransactionBytes` once your prover and salt service are configured.

## Publish

```bash
pnpm --dir packages/cairn-sdk build
pnpm --dir packages/cairn-sdk publish --access public
```
