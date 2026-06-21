import { Transaction } from '@mysten/sui/transactions';
import { CAIRN_PACKAGE_ID, suiToMist } from './constants';
import type { ChainActionResult, DemoInvoice, Policy, WalrusReference } from './types';

export type SignAndExecute = (input: { transaction: Transaction }) => Promise<{
  digest?: string;
  effects?: unknown;
  rawEffects?: number[];
  objectChanges?: Array<{ type?: string; objectId?: string }> | null;
}>;

export function isLiveChainReady(walletAddress?: string | null): boolean {
  return Boolean(walletAddress && CAIRN_PACKAGE_ID.startsWith('0x'));
}

export async function createPolicyOnSui(
  signAndExecute: SignAndExecute,
  policy: Policy,
  owner: string
): Promise<ChainActionResult> {
  if (!isLiveChainReady(owner)) return localOnlyResult();

  const tx = new Transaction();
  tx.moveCall({
    target: `${CAIRN_PACKAGE_ID}::cairn::create_policy`,
    arguments: [
      tx.pure.u64(policy.maxAutoPayMist.toString()),
      tx.pure.vector('string', policy.approvedSuppliers.map((supplier) => supplier.name)),
      tx.pure.vector('address', policy.approvedSuppliers.map((supplier) => supplier.payee)),
      tx.pure.address(owner),
      tx.pure.address(owner)
    ]
  });

  const result = await signAndExecute({ transaction: tx });
  return {
    txDigest: result.digest,
    objectId: createdObjectId(result),
    localOnly: false
  };
}

export async function submitIntentOnSui(
  signAndExecute: SignAndExecute,
  policyObjectId: string,
  invoice: DemoInvoice,
  evidence: WalrusReference,
  owner?: string | null
): Promise<ChainActionResult> {
  if (!isLiveChainReady(owner)) return localOnlyResult();

  const tx = new Transaction();
  tx.moveCall({
    target: `${CAIRN_PACKAGE_ID}::cairn::submit_intent`,
    arguments: [
      tx.object(policyObjectId),
      tx.pure.string(invoice.id),
      tx.pure.string(invoice.supplier),
      tx.pure.address(invoice.payee),
      tx.pure.u64(suiToMist(invoice.amountSui).toString()),
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest)
    ]
  });

  const result = await signAndExecute({ transaction: tx });
  return {
    txDigest: result.digest,
    objectId: createdObjectId(result),
    localOnly: false
  };
}

export async function executeAllowedPaymentOnSui(
  signAndExecute: SignAndExecute,
  policyObjectId: string,
  intentObjectId: string,
  invoice: DemoInvoice,
  evidence: WalrusReference,
  owner?: string | null
): Promise<ChainActionResult> {
  if (!isLiveChainReady(owner)) return localOnlyResult();

  const tx = new Transaction();
  const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(suiToMist(invoice.amountSui).toString())]);
  tx.moveCall({
    target: `${CAIRN_PACKAGE_ID}::cairn::auto_execute_if_allowed`,
    arguments: [
      tx.object(policyObjectId),
      tx.object(intentObjectId),
      coin,
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest)
    ]
  });

  const result = await signAndExecute({ transaction: tx });
  return {
    txDigest: result.digest,
    objectId: createdObjectId(result),
    localOnly: false
  };
}

export async function approveAndExecuteOnSui(
  signAndExecute: SignAndExecute,
  policyObjectId: string,
  intentObjectId: string,
  invoice: DemoInvoice,
  evidence: WalrusReference,
  owner?: string | null
): Promise<ChainActionResult> {
  if (!isLiveChainReady(owner)) return localOnlyResult();

  const tx = new Transaction();
  tx.moveCall({
    target: `${CAIRN_PACKAGE_ID}::cairn::approve_intent`,
    arguments: [
      tx.object(policyObjectId),
      tx.object(intentObjectId),
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest)
    ]
  });
  const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(suiToMist(invoice.amountSui).toString())]);
  tx.moveCall({
    target: `${CAIRN_PACKAGE_ID}::cairn::execute_approved`,
    arguments: [
      tx.object(policyObjectId),
      tx.object(intentObjectId),
      coin,
      tx.pure.string(evidence.blobId),
      tx.pure.string(evidence.digest)
    ]
  });

  const result = await signAndExecute({ transaction: tx });
  return {
    txDigest: result.digest,
    objectId: createdObjectId(result),
    localOnly: false
  };
}

function localOnlyResult(): ChainActionResult {
  return {
    localOnly: true,
    txDigest: `local-${crypto.randomUUID()}`,
    objectId: `local-${crypto.randomUUID()}`
  };
}

function createdObjectId(result: Awaited<ReturnType<SignAndExecute>>): string | undefined {
  return result.objectChanges?.find((change) => change.type === 'created')?.objectId;
}
