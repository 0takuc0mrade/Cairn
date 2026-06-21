import { suiToMist } from './constants';
import type { AgentDecision, DemoInvoice, Policy } from './types';

export function evaluateInvoice(invoice: DemoInvoice, policy: Policy): AgentDecision {
  if (!policy.active) {
    return {
      status: 'blocked',
      risk: 'High',
      recommendation: 'Blocked',
      reason: 'The active policy is disabled.',
      matchedPolicyFacts: ['Policy active flag is false']
    };
  }

  const supplier = policy.approvedSuppliers.find(
    (candidate) => candidate.name.toLowerCase() === invoice.supplier.toLowerCase()
  );

  if (!supplier) {
    return {
      status: 'blocked',
      risk: 'High',
      recommendation: 'Do not pay',
      reason: `${invoice.supplier} is not on the approved supplier list.`,
      matchedPolicyFacts: ['Supplier approval check failed']
    };
  }

  const amountMist = suiToMist(invoice.amountSui);

  if (amountMist <= policy.maxAutoPayMist) {
    return {
      status: 'allowed',
      risk: 'Low',
      recommendation: 'Auto-pay allowed',
      reason: 'Supplier is approved and amount is below the policy limit.',
      matchedPolicyFacts: [
        'Supplier is approved',
        `Amount ${invoice.amountSui} SUI is within the auto-pay limit`
      ]
    };
  }

  return {
    status: 'approval_required',
    risk: 'Medium',
    recommendation: 'Approval required',
    reason: 'Supplier is approved, but amount exceeds the auto-pay policy limit.',
    matchedPolicyFacts: [
      'Supplier is approved',
      `Amount ${invoice.amountSui} SUI exceeds the auto-pay limit`
    ]
  };
}
