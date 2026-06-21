export function DemoScenario() {
  const timeline = [
    {
      time: '14:23:47 UTC',
      status: 'initiated',
      event: 'market_opportunity_detected',
      details: 'USDC-SOL arbitrage • Volume: $500k • Within policy limits',
      color: 'text-primary',
    },
    {
      time: '14:23:51 UTC',
      status: 'verification',
      event: 'policy_constraints_evaluated',
      details: 'spending_limit: $1M ✓ | risk_factor: 0.34 ✓ | approval_threshold: met ✓',
      color: 'text-accent',
    },
    {
      time: '14:23:53 UTC',
      status: 'verified',
      event: 'execution_approved',
      details: 'all_boundaries_satisfied=true | ready_for_blockchain=true',
      color: 'text-primary',
    },
    {
      time: '14:24:02 UTC',
      status: 'executed',
      event: 'asset_swap_confirmed',
      details: 'swap: 500 USDC → 2.34 SOL | tx_hash: 0x7f2a...',
      color: 'text-primary',
    },
    {
      time: '14:24:03 UTC',
      status: 'recorded',
      event: 'audit_trail_preserved',
      details: 'proof_stored: walrus://cairn/tx/7f2a | retention: ∞ | status: permanent',
      color: 'text-secondary',
    },
  ]

  return (
    <section className="bg-background py-32 border-b-2 border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-1 w-6 bg-primary"></div>
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Live Audit Trail</span>
          </div>
          <h2 className="text-7xl sm:text-8xl font-black text-foreground mb-6 leading-none text-balance">
            See it execute
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            A real-world autonomous trading scenario. Every step verified on-chain, every decision recorded forever on Walrus.
          </p>
        </div>

        {/* Command-line style interface - no rounded corners */}
        <div className="bg-card border-2 border-border overflow-hidden">
          {/* Header */}
          <div className="bg-foreground/5 border-b-2 border-border px-6 py-4 flex items-center gap-3">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-primary opacity-70"></div>
              <div className="w-3 h-3 rounded-full bg-accent opacity-70"></div>
              <div className="w-3 h-3 rounded-full bg-secondary opacity-70"></div>
            </div>
            <span className="text-xs font-mono text-muted-foreground ml-4">cairn@trader ~ transaction_log</span>
          </div>

          {/* Timeline content */}
          <div className="divide-y divide-border">
            {timeline.map((event, idx) => (
              <div key={idx} className="px-6 py-8 hover:bg-foreground/2 transition-colors duration-200 border-l-4 border-l-transparent hover:border-l-primary">
                <div className="font-mono space-y-3">
                  {/* Timestamp and status indicator */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground">{event.time}</span>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          event.status === 'recorded' ? 'bg-secondary' : 'bg-primary'
                        }`}
                      ></div>
                      <span className="text-xs text-muted-foreground uppercase tracking-widest">
                        [{event.status}]
                      </span>
                    </div>
                  </div>

                  {/* Event name */}
                  <div>
                    <span className={`text-base font-black ${event.color}`}>
                      $ {event.event}
                    </span>
                  </div>

                  {/* Event details */}
                  <div className="text-sm text-muted-foreground leading-relaxed pl-4 border-l border-border/50">
                    {event.details}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer status bar */}
          <div className="bg-foreground/5 border-t-2 border-border px-6 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="font-mono">
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Status</p>
                <p className="text-base font-black text-primary">✓ VERIFIED · EXECUTED · RECORDED</p>
              </div>
              <div className="font-mono">
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Proof Location</p>
                <p className="text-base text-foreground">walrus://cairn/tx/7f2a2d91</p>
              </div>
              <div className="font-mono">
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Permanence</p>
                <p className="text-base font-black text-secondary">∞ Forever</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
