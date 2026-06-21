export function HowItWorks() {
  const steps = [
    {
      num: '1',
      title: 'Policy Definition',
      description: 'Users deploy policies as Sui smart contracts. Set spending limits, asset restrictions, approval rules.',
      icon: '⚙',
    },
    {
      num: '2',
      title: 'Agent Execution',
      description: 'Autonomous agent identifies opportunity and prepares transaction within policy constraints.',
      icon: '⚡',
    },
    {
      num: '3',
      title: 'Policy Verification',
      description: 'Cairn validator cross-checks transaction against policy. Passes boundary checks or blocks.',
      icon: '✓',
    },
    {
      num: '4',
      title: 'Walrus Record',
      description: 'Approved transaction hashed and stored on Walrus. Immutable audit trail created forever.',
      icon: '📦',
    },
  ]

  return (
    <section className="bg-background py-32 border-b-2 border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-1 w-6 bg-primary"></div>
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Execution Flow</span>
          </div>
          <h2 className="text-7xl sm:text-8xl font-black text-foreground mb-6 leading-none text-balance">
            Four layers
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            From policy definition to permanent record. Every step is deterministic, verifiable, and unchangeable.
          </p>
        </div>

        {/* Vertical flow with connecting lines */}
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute left-12 top-0 bottom-0 w-px bg-gradient-to-b from-primary via-border to-muted opacity-30"></div>

          {/* Steps */}
          <div className="space-y-8 lg:space-y-12">
            {steps.map((step, idx) => (
              <div key={idx} className="relative">
                {/* Grid layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                  {/* Number circle */}
                  <div className="lg:col-span-2 flex items-start">
                    <div className="relative flex items-center justify-center">
                      <div className="h-24 w-24 border-2 border-border bg-card flex items-center justify-center">
                        <div className="flex flex-col items-center">
                          <span className="text-2xl font-black text-primary">{step.num}</span>
                          <span className="text-2xl">{step.icon}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="lg:col-span-10 pt-2">
                    <div className="border-l-2 border-border pl-8 py-2">
                      <h3 className="text-3xl font-black text-foreground mb-3">
                        {step.title}
                      </h3>
                      <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Connector arrow to next step (except last) */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute left-[54px] top-[120px] h-8 flex items-center justify-center">
                    <div className="text-primary text-2xl opacity-50">↓</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
