import { describe, expect, it } from 'vitest';
import { evaluateInvoice } from '../lib/agent';
import { demoInvoices, demoPolicy } from '../lib/constants';

describe('deterministic invoice agent', () => {
  it('allows the 420 SUI Acme invoice', () => {
    const decision = evaluateInvoice(demoInvoices[0], demoPolicy);

    expect(decision.status).toBe('allowed');
    expect(decision.risk).toBe('Low');
    expect(decision.recommendation).toBe('Auto-pay allowed');
  });

  it('requires approval for the 1,200 SUI Acme invoice', () => {
    const decision = evaluateInvoice(demoInvoices[1], demoPolicy);

    expect(decision.status).toBe('approval_required');
    expect(decision.risk).toBe('Medium');
    expect(decision.reason).toContain('exceeds');
  });

  it('blocks unapproved suppliers', () => {
    const decision = evaluateInvoice(
      {
        ...demoInvoices[0],
        supplier: 'Unknown Vendor'
      },
      demoPolicy
    );

    expect(decision.status).toBe('blocked');
    expect(decision.risk).toBe('High');
  });
});
