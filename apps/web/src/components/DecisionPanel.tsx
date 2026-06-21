import { BrainCircuit } from 'lucide-react';
import { StatusPill } from './StatusPill';
import type { AgentDecision, DemoInvoice } from '../lib/types';

interface DecisionPanelProps {
  invoice?: DemoInvoice;
  decision?: AgentDecision;
  error?: string;
}

export function DecisionPanel({ invoice, decision, error }: DecisionPanelProps) {
  return (
    <section className="panel decision-panel">
      <div className="panel-heading">
        <BrainCircuit size={18} />
        <div>
          <span className="eyebrow">Agent decision</span>
          <h2>{invoice ? invoice.id : 'Awaiting invoice'}</h2>
        </div>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      {decision ? (
        <div className="decision-body">
          <StatusPill status={decision.status} />
          <div>
            <span className="decision-label">Risk</span>
            <strong>{decision.risk}</strong>
          </div>
          <div>
            <span className="decision-label">Recommendation</span>
            <strong>{decision.recommendation}</strong>
          </div>
          <p>{decision.reason}</p>
          <ul>
            {decision.matchedPolicyFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="muted">Run an invoice to generate a deterministic decision and evidence bundle.</p>
      )}
    </section>
  );
}
