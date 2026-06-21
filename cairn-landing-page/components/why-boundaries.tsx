export function WhyBoundaries() {
  const reasons = [
    {
      title: 'Verifiable Execution',
      description: 'Every agent decision creates cryptographic proof. Actions are recorded on Walrus—queryable, auditable, forever.',
      icon: '◆',
      accent: 'text-primary',
    },
    {
      title: 'Enforced Boundaries',
      description: 'Sui smart contracts enforce policies before asset transfer. Agents cannot deviate. Math replaces trust.',
      icon: '◇',
      accent: 'text-accent',
    },
    {
      title: 'Institutional Grade',
      description: 'Complete audit trail enables SEC compliance, institutional oversight, and regulatory requirements at scale.',
      icon: '⊞',
      accent: 'text-primary',
    },
    {
      title: 'Zero-Trust Architecture',
      description: 'Transparent proof replaces intermediaries. Users verify agent behavior directly through on-chain evidence.',
      icon: '⊗',
      accent: 'text-accent',
    },
  ]

  return (
    <section className="bg-background py-32 border-b-2 border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-24">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-1 w-6 bg-primary"></div>
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Problem Space</span>
          </div>
          <h2 className="text-7xl sm:text-8xl font-black text-foreground mb-6 leading-none text-balance">
            Autonomy needs proof
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Autonomous agents handling billions in assets create systemic risk without verification. Cairn doesn't eliminate risk—it makes it verifiable.
          </p>
        </div>

        {/* Grid of protocol objects */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {reasons.map((reason, idx) => (
            <div
              key={idx}
              className="border-2 border-border bg-card p-0 overflow-hidden group hover:border-foreground transition-colors duration-300"
            >
              {/* Header bar */}
              <div className="bg-background/50 border-b-2 border-border px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`text-2xl font-black ${reason.accent}`}>{reason.icon}</span>
                  <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Protocol Object</span>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 py-8">
                <h3 className="text-2xl font-black text-foreground mb-4">
                  {reason.title}
                </h3>
                <p className="text-base text-muted-foreground leading-relaxed">
                  {reason.description}
                </p>
              </div>

              {/* Footer indicator */}
              <div className="px-6 py-4 bg-background/30 border-t border-border flex items-center justify-between">
                <span className="text-xs font-mono text-muted-foreground">Status: Active</span>
                <span className="text-xs font-mono text-primary">→</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
