interface Invoice {
  id: string
  vendor: string
  amount: number
  currency: string
  description: string
  autoApprove: boolean
}

export function InvoiceSelector({
  invoices,
  activeInvoice,
  onSelectInvoice,
}: {
  invoices: { A: Invoice; B: Invoice }
  activeInvoice: 'A' | 'B'
  onSelectInvoice: (invoice: 'A' | 'B') => void
}) {
  return (
    <div className="border-2 border-border bg-card p-0 overflow-hidden">
      <div className="bg-foreground/5 border-b-2 border-border px-6 py-4">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Select Invoice</p>
      </div>
      <div className="divide-y-2 divide-border">
        {(['A', 'B'] as const).map((key) => {
          const invoice = invoices[key]
          const isActive = activeInvoice === key

          return (
            <button
              key={key}
              onClick={() => onSelectInvoice(key)}
              className={`w-full text-left px-6 py-6 transition-colors ${
                isActive ? 'bg-primary/10 border-l-4 border-l-primary' : 'hover:bg-foreground/2 border-l-4 border-l-transparent'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-mono text-xs text-muted-foreground mb-1">Invoice {key}</p>
                  <p className="font-black text-foreground">{invoice.id}</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-xl text-primary">{invoice.amount}</p>
                  <p className="text-xs text-muted-foreground">{invoice.currency}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{invoice.vendor}</p>
              <div className="flex gap-2">
                <span className="text-xs px-2 py-1 bg-foreground/5 border border-border text-foreground font-mono">
                  {invoice.description}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
