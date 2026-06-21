interface Invoice {
  id: string
  vendor: string
  amount: number
  currency: string
  description: string
  autoApprove: boolean
}

export function AgentEvaluation({ invoice }: { invoice: Invoice }) {
  return (
    <div className="border-2 border-border bg-card p-0 overflow-hidden">
      <div className="bg-foreground/5 border-b-2 border-border px-6 py-4 flex items-center gap-3">
        <span className="text-2xl font-black text-primary">⚡</span>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Agent Analysis</p>
      </div>
      <div className="px-6 py-8">
        <div className="font-mono space-y-4">
          <div>
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Invoice Details</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between pl-4 border-l-2 border-border">
                <span className="text-muted-foreground">Vendor</span>
                <span className="text-foreground font-black">{invoice.vendor}</span>
              </div>
              <div className="flex justify-between pl-4 border-l-2 border-border">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-foreground font-black">{invoice.amount} {invoice.currency}</span>
              </div>
              <div className="flex justify-between pl-4 border-l-2 border-border">
                <span className="text-muted-foreground">Description</span>
                <span className="text-foreground font-black">{invoice.description}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Evaluation</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-primary font-black">✓</span>
                <span className="text-foreground">Valid vendor in network</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-primary font-black">✓</span>
                <span className="text-foreground">Invoice format verified</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-primary font-black">✓</span>
                <span className="text-foreground">Amount reasonable</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-primary font-black">→</span>
                <span className="text-foreground">Ready for policy check</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
