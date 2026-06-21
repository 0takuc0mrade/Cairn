interface Invoice {
  id: string
  vendor: string
  amount: number
  currency: string
  description: string
  autoApprove: boolean
}

export function ExecutionPanel({ invoice }: { invoice: Invoice }) {
  return (
    <div className="border-2 border-border bg-card p-0 overflow-hidden">
      <div className="bg-foreground/5 border-b-2 border-border px-6 py-4 flex items-center gap-3">
        <span className="text-2xl font-black text-primary">⚙</span>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Blockchain Execution</p>
      </div>
      <div className="px-6 py-8">
        <div className="space-y-6 font-mono">
          <div>
            <p className="text-xs text-muted-foreground mb-3 uppercase tracking-widest">Transaction Details</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between pl-4 border-l-2 border-border">
                <span className="text-muted-foreground">From</span>
                <span className="text-foreground font-black">0x7f2a2d91...4e9b</span>
              </div>
              <div className="flex justify-between pl-4 border-l-2 border-border">
                <span className="text-muted-foreground">To</span>
                <span className="text-foreground font-black">0xa3b5c2d1...8f2e</span>
              </div>
              <div className="flex justify-between pl-4 border-l-2 border-border">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-primary font-black">{invoice.amount} {invoice.currency}</span>
              </div>
              <div className="flex justify-between pl-4 border-l-2 border-border">
                <span className="text-muted-foreground">Network</span>
                <span className="text-foreground font-black">Sui Mainnet</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs text-muted-foreground mb-3 uppercase tracking-widest">Execution Status</p>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2 bg-primary/5 border border-primary/20">
                <span className="text-sm text-primary font-black animate-pulse">●</span>
                <span className="text-sm text-foreground">Transaction submitted to Sui blockchain</span>
              </div>
              <div className="flex items-center gap-3 p-2 hover:bg-foreground/2">
                <span className="text-sm text-muted-foreground font-mono">tx_hash:</span>
                <span className="text-sm text-primary font-black">0x7f2a2d91...</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="inline-block px-3 py-2 bg-primary/10 border border-primary text-primary font-mono text-xs font-black">
              ✓ Confirmed • 14:24:02 UTC
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
