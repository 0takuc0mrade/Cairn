import { describe, expect, it } from 'vitest';
import { evaluateInvoice } from '../lib/agent';
import { demoInvoices, demoPolicy } from '../lib/constants';
import { createEvidenceBundle, sha256Hex, stableJson } from '../lib/evidence';

describe('evidence bundles', () => {
  it('captures invoice, policy, decision, and result', () => {
    const invoice = demoInvoices[0];
    const decision = evaluateInvoice(invoice, demoPolicy);
    const bundle = createEvidenceBundle(invoice, demoPolicy, decision, 'allowed');

    expect(bundle.version).toBe('cairn.evidence.v1');
    expect(bundle.invoice.id).toBe('INV-001');
    expect(bundle.policySnapshot.maxAutoPaySui).toBe('500 SUI');
    expect(bundle.decision.status).toBe('allowed');
    expect(bundle.result.status).toBe('allowed');
  });

  it('produces a stable digest for the serialized bundle', async () => {
    const invoice = demoInvoices[1];
    const decision = evaluateInvoice(invoice, demoPolicy);
    const bundle = createEvidenceBundle(invoice, demoPolicy, decision, 'approval_required');
    const digest = await sha256Hex(stableJson(bundle));

    expect(digest).toMatch(/^[a-f0-9]{64}$/);
  });
});
