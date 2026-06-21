import { FileText, Play } from 'lucide-react';
import type { DemoInvoice } from '../lib/types';

interface InvoiceQueueProps {
  invoices: DemoInvoice[];
  runningInvoiceId?: string;
  disabled: boolean;
  onRun: (invoice: DemoInvoice) => void;
}

export function InvoiceQueue({ invoices, runningInvoiceId, disabled, onRun }: InvoiceQueueProps) {
  return (
    <section className="panel invoice-panel">
      <div className="panel-heading">
        <FileText size={18} />
        <div>
          <span className="eyebrow">Invoice queue</span>
          <h2>Run agent checks</h2>
        </div>
      </div>

      <div className="invoice-list">
        {invoices.map((invoice) => (
          <article className="invoice-card" key={invoice.id}>
            <div>
              <span className="invoice-id">{invoice.id}</span>
              <h3>{invoice.supplier}</h3>
              <p>{invoice.rawText}</p>
            </div>
            <div className="invoice-action">
              <strong>{invoice.amountSui.toLocaleString()} SUI</strong>
              <button
                className="icon-button"
                type="button"
                aria-label={`Run ${invoice.id}`}
                disabled={disabled || runningInvoiceId === invoice.id}
                onClick={() => onRun(invoice)}
              >
                <Play size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
