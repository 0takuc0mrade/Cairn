import type { DecisionStatus, IntentStatus } from '../lib/types';

const statusLabels: Record<string, string> = {
  allowed: 'Policy enforced',
  approval_required: 'Approval required',
  blocked: 'Blocked',
  approved: 'Approved',
  executed: 'Executed',
  draft: 'Draft',
  stored: 'Evidence stored',
  created: 'Created'
};

export function StatusPill({ status }: { status: DecisionStatus | IntentStatus | 'stored' | 'created' }) {
  return <span className={`status-pill status-${status}`}>{statusLabels[status] ?? status}</span>;
}
