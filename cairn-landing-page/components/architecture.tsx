export function Architecture() {
  const layers = [
    {
      layer: '04',
      name: 'Walrus Archive',
      description: 'Immutable proof storage. All approvals, rejections, and execution records preserved forever.',
      icon: '📦',
      color: 'text-secondary',
    },
    {
      layer: '03',
      name: 'Cairn Validator',
      description: 'Policy verification engine. Ensures compliance before blockchain execution. Acts as the trust layer.',
      icon: '✓',
      color: 'text-primary',
    },
    {
      layer: '02',
      name: 'Agent Runtime',
      description: 'Autonomous agent execution within constraints. Prepares transactions, validates against policy.',
      icon: '⚡',
      color: 'text-accent',
    },
    {
      layer: '01',
      name: 'Sui Policy Engine',
      description: 'On-chain policy enforcement via Move smart contracts. Defines boundaries, limits, rules.',
      icon: '⚙',
      color: 'text-primary',
    },
  ]

  return (
    <section className="bg-background py-32 border-b-2 border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-1 w-6 bg-primary"></div>
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">System Design</span>
          </div>
          <h2 className="text-7xl sm:text-8xl font-black text-foreground mb-6 leading-none text-balance">
            Built on Sui + Walrus
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Four layers. Policy enforcement on-chain. Permanent proof off-chain. Complete architectural separation of concerns.
          </p>
        </div>

        {/* Stack visualization - vertical layers without rounding */}
        <div className="mb-24">
          {layers.map((layer, idx) => (
            <div key={idx} className="relative">
              {/* Layer card */}
              <div className="border-2 border-border bg-card overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch">
                  {/* Layer number and icon */}
                  <div className="lg:col-span-1 bg-foreground/5 border-r-2 border-border px-6 py-8 flex flex-col justify-center items-center">
                    <div className="text-3xl mb-3">{layer.icon}</div>
                    <p className="text-xs font-mono text-muted-foreground font-black">{layer.layer}</p>
                  </div>

                  {/* Content */}
                  <div className="lg:col-span-8 px-8 py-8 border-r-2 border-border">
                    <h3 className={`text-2xl font-black mb-3 ${layer.color}`}>
                      {layer.name}
                    </h3>
                    <p className="text-base text-muted-foreground leading-relaxed">
                      {layer.description}
                    </p>
                  </div>

                  {/* Status indicator */}
                  <div className="lg:col-span-3 bg-foreground/2 px-8 py-8 flex items-center justify-between">
                    <span className="text-xs font-mono text-muted-foreground">Status: Active</span>
                    <span className="text-sm font-black text-primary">→</span>
                  </div>
                </div>
              </div>

              {/* Connecting line */}
              {idx < layers.length - 1 && (
                <div className="h-px bg-border ml-[calc(8.333%_+_1px)]"></div>
              )}
            </div>
          ))}
        </div>

        {/* Integration details - 2 column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sui section */}
          <div className="border-2 border-border bg-card p-0 overflow-hidden">
            {/* Header */}
            <div className="bg-foreground/5 border-b-2 border-border px-8 py-6 flex items-center gap-3">
              <span className="text-2xl font-black text-primary">◆</span>
              <div>
                <h3 className="text-lg font-black text-foreground">Sui Integration</h3>
                <p className="text-xs text-muted-foreground">On-chain policy enforcement</p>
              </div>
            </div>

            {/* Content */}
            <div className="px-8 py-8 space-y-4">
              <div className="flex gap-4 items-start">
                <span className="text-primary font-black mt-1">◇</span>
                <div>
                  <p className="text-sm font-mono text-foreground mb-1">Move smart contracts</p>
                  <p className="text-xs text-muted-foreground">Policies enforced at execution layer</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <span className="text-primary font-black mt-1">◇</span>
                <div>
                  <p className="text-sm font-mono text-foreground mb-1">Deterministic validation</p>
                  <p className="text-xs text-muted-foreground">No deviation from defined constraints</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <span className="text-primary font-black mt-1">◇</span>
                <div>
                  <p className="text-sm font-mono text-foreground mb-1">Asset transfer guarantee</p>
                  <p className="text-xs text-muted-foreground">Transaction executes only if verified</p>
                </div>
              </div>
            </div>
          </div>

          {/* Walrus section */}
          <div className="border-2 border-border bg-card p-0 overflow-hidden">
            {/* Header */}
            <div className="bg-foreground/5 border-b-2 border-border px-8 py-6 flex items-center gap-3">
              <span className="text-2xl font-black text-secondary">◇</span>
              <div>
                <h3 className="text-lg font-black text-foreground">Walrus Integration</h3>
                <p className="text-xs text-muted-foreground">Distributed proof storage</p>
              </div>
            </div>

            {/* Content */}
            <div className="px-8 py-8 space-y-4">
              <div className="flex gap-4 items-start">
                <span className="text-secondary font-black mt-1">◇</span>
                <div>
                  <p className="text-sm font-mono text-foreground mb-1">Permanence guarantee</p>
                  <p className="text-xs text-muted-foreground">Records exist forever, cannot be deleted</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <span className="text-secondary font-black mt-1">◇</span>
                <div>
                  <p className="text-sm font-mono text-foreground mb-1">Cryptographic proofs</p>
                  <p className="text-xs text-muted-foreground">Audit trail authenticity verified always</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <span className="text-secondary font-black mt-1">◇</span>
                <div>
                  <p className="text-sm font-mono text-foreground mb-1">Compliance-ready query</p>
                  <p className="text-xs text-muted-foreground">Full history available for regulatory audit</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
