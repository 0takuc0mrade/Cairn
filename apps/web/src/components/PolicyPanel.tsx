import { ShieldCheck } from 'lucide-react';
import { formatSui } from '../lib/constants';
import type { Policy } from '../lib/types';

interface PolicyPanelProps {
  policy: Policy;
  onCreatePolicy: () => void;
  creating: boolean;
  policyObjectId?: string;
}

export function PolicyPanel({ policy, onCreatePolicy, creating, policyObjectId }: PolicyPanelProps) {
  return (
    <section className="panel policy-panel">
      <div className="panel-heading">
        <ShieldCheck size={18} />
        <div>
          <span className="eyebrow">Active policy</span>
          <h2>Supplier payment guardrail</h2>
        </div>
      </div>

      <dl className="policy-grid">
        <div>
          <dt>Auto-pay limit</dt>
          <dd>{formatSui(policy.maxAutoPayMist)}</dd>
        </div>
        <div>
          <dt>Approved supplier</dt>
          <dd>{policy.approvedSuppliers[0]?.name}</dd>
        </div>
        <div>
          <dt>Approver</dt>
          <dd>{policy.approver === '0xapprover' ? 'Connected owner' : shortAddress(policy.approver)}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{policy.active ? 'Active' : 'Inactive'}</dd>
        </div>
      </dl>

      <button className="primary-button" type="button" onClick={onCreatePolicy} disabled={creating}>
        {policyObjectId ? 'Policy anchored' : creating ? 'Creating policy...' : 'Create policy marker'}
      </button>
    </section>
  );
}

function shortAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
