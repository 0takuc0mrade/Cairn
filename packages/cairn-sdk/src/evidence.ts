import { formatSui } from './constants.js'
import type { AgentDecision, DemoInvoice, EvidenceBundle, IntentStatus, Policy } from './types.js'

export function createEvidenceBundle(
  invoice: DemoInvoice,
  policy: Policy,
  decision: AgentDecision,
  status: IntentStatus,
  createdAt = new Date(),
): EvidenceBundle {
  return {
    version: 'cairn.evidence.v1',
    createdAt: createdAt.toISOString(),
    invoice,
    policySnapshot: {
      maxAutoPayMist: policy.maxAutoPayMist.toString(),
      maxAutoPaySui: formatSui(policy.maxAutoPayMist),
      approvedSuppliers: policy.approvedSuppliers,
      owner: policy.owner,
      agent: policy.agent,
      approver: policy.approver,
    },
    decision,
    result: {
      status,
      action: actionForStatus(status),
      reason: decision.reason,
    },
  }
}

export async function sha256Hex(value: string, cryptoApi: Crypto = crypto): Promise<string> {
  const bytes = new TextEncoder().encode(value)
  const hash = await cryptoApi.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function stableJson(value: unknown): string {
  return JSON.stringify(value, (_, item) => (typeof item === 'bigint' ? item.toString() : item), 2)
}

function actionForStatus(status: IntentStatus): string {
  switch (status) {
    case 'allowed':
      return 'Auto-pay permitted by policy'
    case 'approval_required':
      return 'Auto-execution blocked until manual approval'
    case 'approved':
      return 'Manual approval recorded'
    case 'executed':
      return 'Payment execution recorded'
    case 'blocked':
      return 'Action blocked by policy'
    case 'draft':
      return 'Intent prepared'
  }
}
