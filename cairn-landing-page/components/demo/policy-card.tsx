export function PolicyCard({ rules }: { rules: { monthlyLimit: number; transactionLimit: number; autoApproveThreshold: number; requiredApprovers: number } }) {
  return (
    <div className="border-2 border-border bg-card p-0 overflow-hidden">
      <div className="bg-foreground/5 border-b-2 border-border px-6 py-4 flex items-center gap-2">
        <span className="text-primary font-black text-lg">◆</span>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Enforcement Rules</p>
      </div>
      <div className="px-6 py-6 space-y-5">
        <div className="border-l-2 border-primary pl-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">Monthly Ceiling</p>
          <p className="text-2xl font-black text-foreground">{rules.monthlyLimit}</p>
          <p className="text-xs text-muted-foreground font-mono">SUI</p>
        </div>
        <div className="border-l-2 border-border pl-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">Per Transaction</p>
          <p className="text-2xl font-black text-foreground">{rules.transactionLimit}</p>
          <p className="text-xs text-muted-foreground font-mono">SUI</p>
        </div>
        <div className="border-l-2 border-accent pl-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">Auto-Approve Below</p>
          <p className="text-2xl font-black text-accent">{rules.autoApproveThreshold}</p>
          <p className="text-xs text-muted-foreground font-mono">SUI</p>
        </div>
        <div className="border-t-2 border-border pt-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-2">Approvers</p>
          <div className="flex gap-2">
            {Array(rules.requiredApprovers).fill(0).map((_, i) => (
              <div key={i} className="w-8 h-8 border-2 border-primary bg-primary/10 flex items-center justify-center">
                <span className="text-xs font-black text-primary">{i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
