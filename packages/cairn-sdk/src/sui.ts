import { Transaction } from '@mysten/sui/transactions'
import { displaySuiToChainMist, scaleDisplayMistToChainMist } from './constants.js'
import type { ChainActionResult, DemoInvoice, Policy, SignAndExecute, WalrusReference } from './types.js'

export function isLiveChainReady(packageId: string, walletAddress?: string | null): boolean {
  return Boolean(walletAddress && packageId.startsWith('0x'))
}

export async function createPolicyOnSui(
  packageId: string,
  signAndExecute: SignAndExecute,
  policy: Policy,
  owner: string,
  chainMistPerDisplaySui?: bigint,
): Promise<ChainActionResult> {
  if (!isLiveChainReady(packageId, owner)) return localOnlyResult()

  const tx = new Transaction()
  tx.moveCall({
    target: `${packageId}::cairn::create_policy`,
    arguments: [
      tx.pure.u64(scaleDisplayMistToChainMist(policy.maxAutoPayMist, chainMistPerDisplaySui).toString()),
      tx.pure.vector('string', policy.approvedSuppliers.map((supplier) => supplier.name)),
      tx.pure.vector('address', policy.approvedSuppliers.map((supplier) => supplier.payee)),
      tx.pure.address(policy.approver),
      tx.pure.address(policy.agent),
    ],
  })

  const result = await signAndExecute({ transaction: tx })
  return { txDigest: result.digest, objectId: createdObjectId(result), localOnly: false }
}

export async function submitIntentOnSui(
  packageId: string,
  signAndExecute: SignAndExecute,
  policyObjectId: string,
  invoice: DemoInvoice,
  evidence: WalrusReference,
  owner?: string | null,
  chainMistPerDisplaySui?: bigint,
): Promise<ChainActionResult> {
  if (!isLiveChainReady(packageId, owner)) return localOnlyResult()

  const tx = new Transaction()
  tx.moveCall({
    target: `${packageId}::cairn::submit_intent`,
    arguments: [
      tx.object(policyObjectId),
      tx.pure.string(invoice.id),
      tx.pure.string(invoice.supplier),
      tx.pure.address(invoice.payee),
      tx.pure.u64(displaySuiToChainMist(invoice.amountSui, chainMistPerDisplaySui).toString()),
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest),
    ],
  })

  const result = await signAndExecute({ transaction: tx })
  return { txDigest: result.digest, objectId: createdObjectId(result), localOnly: false }
}

export async function executeAllowedPaymentOnSui(
  packageId: string,
  signAndExecute: SignAndExecute,
  policyObjectId: string,
  intentObjectId: string,
  invoice: DemoInvoice,
  evidence: WalrusReference,
  owner?: string | null,
  chainMistPerDisplaySui?: bigint,
): Promise<ChainActionResult> {
  if (!isLiveChainReady(packageId, owner)) return localOnlyResult()

  const tx = new Transaction()
  const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(displaySuiToChainMist(invoice.amountSui, chainMistPerDisplaySui).toString())])
  tx.moveCall({
    target: `${packageId}::cairn::auto_execute_if_allowed`,
    arguments: [
      tx.object(policyObjectId),
      tx.object(intentObjectId),
      coin,
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest),
    ],
  })

  const result = await signAndExecute({ transaction: tx })
  return { txDigest: result.digest, objectId: createdObjectId(result), localOnly: false }
}

export async function approveAndExecuteOnSui(
  packageId: string,
  signAndExecute: SignAndExecute,
  policyObjectId: string,
  intentObjectId: string,
  invoice: DemoInvoice,
  evidence: WalrusReference,
  owner?: string | null,
  chainMistPerDisplaySui?: bigint,
): Promise<ChainActionResult> {
  if (!isLiveChainReady(packageId, owner)) return localOnlyResult()

  const tx = new Transaction()
  tx.moveCall({
    target: `${packageId}::cairn::approve_intent`,
    arguments: [
      tx.object(policyObjectId),
      tx.object(intentObjectId),
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest),
    ],
  })
  const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(displaySuiToChainMist(invoice.amountSui, chainMistPerDisplaySui).toString())])
  tx.moveCall({
    target: `${packageId}::cairn::execute_approved`,
    arguments: [
      tx.object(policyObjectId),
      tx.object(intentObjectId),
      coin,
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest),
    ],
  })

  const result = await signAndExecute({ transaction: tx })
  return { txDigest: result.digest, objectId: createdObjectId(result), localOnly: false }
}

function createdObjectId(result: Awaited<ReturnType<SignAndExecute>>): string | undefined {
  return result.objectChanges?.find((change) => change.type === 'created')?.objectId
}

function localOnlyResult(): ChainActionResult {
  return {
    localOnly: true,
    txDigest: `local-${crypto.randomUUID()}`,
    objectId: `local-${crypto.randomUUID()}`,
  }
}
