interface Invoice {
  id: string
  vendor: string
  amount: number
  currency: string
  description: string
  autoApprove: boolean
}

interface PolicyRules {
  monthlyLimit: number
  transactionLimit: number
  autoApproveThreshold: number
  requiredApprovers: number
}

export function PolicyCheckResult({
  invoice,
  rules,
  needsApproval,
  approved,
}: {
  invoice: Invoice
  rules: PolicyRules
  needsApproval: boolean
  approved: boolean
}) {
  const checks = [
    {
      name: 'Monthly spending limit',
      value: invoice.amount,
      limit: rules.monthlyLimit,
      status: invoice.amount <= rules.monthlyLimit ? 'pass' : 'fail',
    },
    {
      name: 'Transaction limit',
      value: invoice.amount,
      limit: rules.transactionLimit,
      status: invoice.amount <= rules.transactionLimit ? 'pass' : 'fail',
    },
    {
      name: 'Auto-approval threshold',
      value: invoice.amount,
      limit: rules.autoApproveThreshold,
      status: invoice.amount > rules.autoApproveThreshold ? 'warning' : 'pass',
    },
  ]

  return (
    <div className="border-2 border-border bg-card p-0 overflow-hidden">
      <div className="bg-foreground/5 border-b-2 border-border px-6 py-4 flex items-center gap-3">
        <span className="text-2xl font-black text-primary">✓</span>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Policy Check Result</p>
      </div>
      <div className="px-6 py-8">
        <div className="space-y-4 font-mono">
          {checks.map((check, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 border-l-4 border-l-transparent hover:border-l-primary hover:bg-foreground/2 transition-colors">
              <span className="text-sm text-muted-foreground">{check.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-foreground font-black">{check.value} / {check.limit}</span>
                <span
                  className={`text-lg font-black ${
                    check.status === 'pass'
                      ? 'text-primary'
                      : check.status === 'warning'
                        ? 'text-accent'
                        : 'text-secondary'
                  }`}
                >
                  {check.status === 'pass' ? '✓' : check.status === 'warning' ? '⚠' : '✗'}
                </span>
              </div>
            </div>
          ))}

          <div className="border-t border-border pt-4 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground uppercase tracking-widest">Overall Status</span>
              <span className={`text-base font-black ${approved ? 'text-primary' : needsApproval ? 'text-accent' : 'text-primary'}`}>
                {approved ? '✓ APPROVED' : needsApproval ? '⚠ NEEDS APPROVAL' : '✓ APPROVED'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
