import { evaluateInvoice } from './agent.js'
import { createEvidenceBundle } from './evidence.js'
import {
  approveAndExecuteOnSui,
  createPolicyOnSui,
  executeAllowedPaymentOnSui,
  isLiveChainReady,
  submitIntentOnSui,
} from './sui.js'
import { storeEvidenceOnWalrus } from './walrus.js'
import type {
  CairnClientConfig,
  CreatePolicyInput,
  ExecutePaymentInput,
  PreparedPayment,
  PreparePaymentInput,
} from './types.js'

export class CairnClient {
  readonly packageId: string
  readonly chainMistPerDisplaySui?: bigint
  readonly walrusPublisherUrl?: string
  readonly walrusAggregatorUrl?: string
  readonly fetch?: typeof fetch
  readonly crypto?: Crypto
  readonly now: () => Date
  readonly uuid: () => string

  constructor(config: CairnClientConfig) {
    this.packageId = config.packageId
    this.chainMistPerDisplaySui = config.chainMistPerDisplaySui
    this.walrusPublisherUrl = config.walrusPublisherUrl
    this.walrusAggregatorUrl = config.walrusAggregatorUrl
    this.fetch = config.fetch
    this.crypto = config.crypto
    this.now = config.now ?? (() => new Date())
    this.uuid = config.uuid ?? (() => crypto.randomUUID())
  }

  isLiveReady(walletAddress?: string | null): boolean {
    return isLiveChainReady(this.packageId, walletAddress)
  }

  createPolicy(input: CreatePolicyInput) {
    return createPolicyOnSui(
      this.packageId,
      input.signAndExecute,
      input.policy,
      input.owner,
      this.chainMistPerDisplaySui,
    )
  }

  evaluateInvoice = evaluateInvoice

  async storeEvidence(...args: Parameters<typeof storeEvidenceOnWalrus>) {
    const [bundle, options] = args
    return storeEvidenceOnWalrus(bundle, {
      publisherUrl: this.walrusPublisherUrl,
      aggregatorUrl: this.walrusAggregatorUrl,
      fetch: this.fetch,
      crypto: this.crypto,
      ...options,
    })
  }

  async preparePayment(input: PreparePaymentInput): Promise<PreparedPayment> {
    const decision = evaluateInvoice(input.invoice, input.policy)
    const status = decision.status === 'allowed' ? 'allowed' : decision.status
    const evidence = await this.storeEvidence(
      createEvidenceBundle(input.invoice, input.policy, decision, status, this.now()),
    )
    const intent = await submitIntentOnSui(
      this.packageId,
      input.signAndExecute,
      input.policyObjectId,
      input.invoice,
      evidence,
      input.owner,
      this.chainMistPerDisplaySui,
    )

    return {
      invoice: input.invoice,
      decision,
      evidence,
      intent,
      intentObjectId: intent.objectId ?? `local-intent-${this.uuid()}`,
      status: decision.status,
    }
  }

  executeAllowedPayment(input: ExecutePaymentInput) {
    return executeAllowedPaymentOnSui(
      this.packageId,
      input.signAndExecute,
      input.policyObjectId,
      input.intentObjectId,
      input.invoice,
      input.evidence,
      input.owner,
      this.chainMistPerDisplaySui,
    )
  }

  approveAndExecute(input: ExecutePaymentInput) {
    return approveAndExecuteOnSui(
      this.packageId,
      input.signAndExecute,
      input.policyObjectId,
      input.intentObjectId,
      input.invoice,
      input.evidence,
      input.owner,
      this.chainMistPerDisplaySui,
    )
  }
}
