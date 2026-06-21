# Cairn

Cairn is a verifiable policy and memory layer for autonomous financial agents on Sui.

The demo proves one concrete workflow:

- Acme Supplies invoice for `420 SUI` is auto-paid because it is below policy.
- Acme Supplies invoice for `1,200 SUI` is blocked for approval, then paid after approval.
- Every decision writes an evidence bundle to Walrus Testnet and anchors the result in the Sui trail.

## Prerequisites

- Node.js 20+
- pnpm
- A Sui Testnet wallet with Test SUI
- Sui CLI for publishing the Move package

The app uses the Walrus public Testnet HTTP publisher and aggregator:

- Publisher: `https://publisher.walrus-testnet.walrus.space`
- Aggregator: `https://aggregator.walrus-testnet.walrus.space`

## Run the frontend

```bash
pnpm install
pnpm dev
```

The active frontend is `cairn-landing-page`, a Next app with:

- `/` landing page
- `/demo` live Cairn flow backed by Dapp Kit, Sui Testnet, and Walrus Testnet

## Publish the contract

Install Sui tooling, switch to Testnet, fund the active address, then run:

```bash
pnpm move:test
pnpm move:publish
```

Copy the published package ID into `cairn-landing-page/.env.local`:

```bash
NEXT_PUBLIC_CAIRN_PACKAGE_ID=0x...
```

Restart the web app after changing environment variables.

Optional role separation for the demo:

```bash
NEXT_PUBLIC_CAIRN_AGENT_ADDRESS=0x...
NEXT_PUBLIC_CAIRN_APPROVER_ADDRESS=0x...
```

If these are omitted, the connected wallet is used for owner, agent, and approver so the live demo remains easy to rehearse. In a real integration, the human owner creates the policy, the agent address submits policy-bound intents through the SDK, and the approver handles exceptions.

## Human auth with zkLogin

The `/demo` page uses zkLogin as the human-facing auth path. Humans sign in with Google; Cairn derives a Sui zkLogin address for that person and shows it as the human identity. Agents do not sign in with Google. Agents integrate through the SDK using an agent address registered in the policy.

For local setup, add these to `cairn-landing-page/.env.local`:

```bash
NEXT_PUBLIC_ZKLOGIN_GOOGLE_CLIENT_ID=...
NEXT_PUBLIC_ZKLOGIN_REDIRECT_URL=http://localhost:3000/demo
NEXT_PUBLIC_ZKLOGIN_DEV_SALT=123456789
NEXT_PUBLIC_ZKLOGIN_PROVER_URL=
```

The public dev salt is only for rehearsal. A production Cairn integration should use a backend salt service and a prover service. Without `NEXT_PUBLIC_ZKLOGIN_PROVER_URL`, the app can authenticate the human and derive their zkLogin address, but live transaction execution still uses the temporary wallet signer fallback.

## SDK

Cairn also ships as a local TypeScript SDK package:

```text
packages/cairn-sdk
```

The SDK is the agent/app integration layer. It exposes:

- `CairnClient`
- `evaluateInvoice`
- `createEvidenceBundle`
- `storeEvidenceOnWalrus`
- Sui transaction builders for policy creation, intent recording, auto-execution, and approval-gated execution
- zkLogin helpers for Google OAuth nonce generation, address derivation, prover requests, and serialized zkLogin transaction signatures

Build it with:

```bash
pnpm build:sdk
```

Publish it with:

```bash
pnpm --dir packages/cairn-sdk publish --access public
```

If the package name `@cairn/sdk` is unavailable on npm, update `packages/cairn-sdk/package.json` to a namespace you control before publishing.

## Demo notes

The `/demo` UI keeps a local trail so the story can be rehearsed while the package ID is not configured. Once `NEXT_PUBLIC_CAIRN_PACKAGE_ID` is set and a wallet is connected on Testnet, Cairn builds real Sui transactions for the policy and payment flow.

The current published Testnet package is:

```text
0x6f73fd1337725578aabcaa41f3c357f0fb85be465351303e225759a0b2d70fad
```
