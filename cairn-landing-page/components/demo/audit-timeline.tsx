interface Invoice {
  id: string
  vendor: string
  amount: number
  currency: string
  description: string
  autoApprove: boolean
}

export function AuditTimeline({
  invoice,
  needsApproval,
  workflowState,
}: {
  invoice: Invoice
  needsApproval: boolean
  workflowState: string
}) {
  const timelineEvents = [
    {
      time: '14:23:47 UTC',
      status: 'initiated',
      event: 'invoice_received',
      description: `Invoice from ${invoice.vendor} for ${invoice.amount} ${invoice.currency}`,
      icon: '📋',
      visible: true,
    },
    {
      time: '14:23:51 UTC',
      status: 'verification',
      event: 'agent_evaluation_complete',
      description: 'All vendor checks passed, format valid, amount reasonable',
      icon: '⚡',
      visible: true,
    },
    {
      time: '14:23:53 UTC',
      status: 'check',
      event: 'policy_constraints_verified',
      description: `Amount ${invoice.amount} SUI within limits. ${needsApproval ? 'Requires manual approval.' : 'Auto-approved.'}`,
      icon: '✓',
      visible: true,
    },
    ...(needsApproval
      ? [
          {
            time: '14:24:00 UTC',
            status: 'approval',
            event: 'approval_requested',
            description: 'Awaiting human approval for high-value transaction',
            icon: '⚠',
            visible: workflowState === 'approval' || workflowState === 'execute' || workflowState === 'stored' || workflowState === 'receipt',
          },
          {
            time: '14:24:02 UTC',
            status: 'approved',
            event: 'approval_granted',
            description: 'Approved by: Human [approval_key_123]',
            icon: '👤',
            visible: workflowState === 'execute' || workflowState === 'stored' || workflowState === 'receipt',
          },
        ]
      : []),
    {
      time: '14:24:05 UTC',
      status: 'executed',
      event: 'transaction_executed',
      description: `Payment processed on Sui blockchain. tx: 0x7f2a2d91...4e9b`,
      icon: '⚙',
      visible: workflowState === 'execute' || workflowState === 'stored' || workflowState === 'receipt',
    },
    {
      time: '14:24:06 UTC',
      status: 'stored',
      event: 'evidence_preserved',
      description: 'Complete audit trail stored on Walrus. Permanent proof created.',
      icon: '📦',
      visible: workflowState === 'stored' || workflowState === 'receipt',
    },
  ]

  const visibleEvents = timelineEvents.filter((e) => e.visible)

  return (
    <div className="border-2 border-border bg-card p-0 overflow-hidden">
      <div className="bg-foreground/5 border-b-2 border-border px-6 py-4 flex items-center gap-3">
        <span className="text-2xl font-black text-secondary">📦</span>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Audit Trail (Walrus)</p>
      </div>
      <div className="px-6 py-8">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-primary via-border to-secondary/50 opacity-30"></div>

          {/* Timeline events */}
          <div className="space-y-6">
            {visibleEvents.map((event, idx) => (
              <div key={idx} className="ml-20">
                <div className="flex items-start gap-4">
                  {/* Timeline dot */}
                  <div className="absolute left-0 w-14 h-14 -ml-7 flex items-center justify-center">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-lg font-black ${
                      event.status === 'stored'
                        ? 'bg-secondary/10 border-secondary text-secondary'
                        : event.status === 'approved'
                          ? 'bg-primary/10 border-primary text-primary'
                          : 'bg-foreground/5 border-border text-foreground'
                    }`}>
                      {event.icon}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 pt-1">
                    <div className="font-mono space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{event.time}</span>
                        <span className="text-xs text-muted-foreground uppercase tracking-widest px-2 py-1 bg-foreground/5 border border-border">
                          [{event.status}]
                        </span>
                      </div>
                      <p className="text-base font-black text-foreground">{event.event}</p>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Final proof location */}
          <div className="ml-20 mt-8 p-4 border-2 border-border bg-foreground/2">
            <p className="text-xs font-mono text-muted-foreground mb-2">Proof Location (Permanent)</p>
            <p className="font-mono font-black text-sm text-primary">walrus://cairn/tx/7f2a2d91/proof</p>
          </div>
        </div>
      </div>
    </div>
  )
}
