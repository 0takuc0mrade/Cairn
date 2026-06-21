import { Button } from './ui/button'

export function FinalCTA() {
  return (
    <section className="bg-background py-32">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main CTA - Structural panel without gradient */}
        <div className="border-2 border-border bg-card p-0 overflow-hidden">
          {/* Header bar */}
          <div className="bg-foreground/5 border-b-2 border-border px-8 py-6">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Next Steps</p>
          </div>

          {/* Main content */}
          <div className="px-8 sm:px-12 py-16 sm:py-20">
            <h2 className="text-6xl sm:text-7xl font-black text-foreground mb-8 leading-tight text-balance">
              Build trustworthy autonomous agents.
            </h2>

            <p className="text-xl text-muted-foreground mb-12 max-w-3xl leading-relaxed">
              Cairn turns autonomous agent risk into verifiable certainty. Deploy on Sui. Store proofs on Walrus. Meet regulatory requirements. Serve institutional customers with confidence.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Button
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-10 py-6 text-lg border-2 border-primary rounded-none"
              >
                Launch Demo Environment
              </Button>
              <Button
                variant="outline"
                className="border-2 border-foreground hover:bg-foreground hover:text-background text-foreground font-black px-10 py-6 text-lg rounded-none"
              >
                Request Early Access
              </Button>
            </div>

            {/* Contact info */}
            <div className="border-t-2 border-border pt-8">
              <p className="text-sm text-muted-foreground mb-2">
                Questions? Our team is here to help.
              </p>
              <a
                href="mailto:hello@cairn.dev"
                className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-mono font-black text-base"
              >
                hello@cairn.dev
                <span>→</span>
              </a>
            </div>
          </div>
        </div>

        {/* Trust metrics - below main CTA */}
        <div className="mt-20 grid grid-cols-3 gap-6">
          <div className="border-2 border-border bg-card p-8">
            <p className="text-4xl sm:text-5xl font-black text-primary mb-2">100%</p>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Verifiable</p>
          </div>
          <div className="border-2 border-border bg-card p-8">
            <p className="text-4xl sm:text-5xl font-black text-secondary mb-2">∞</p>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Permanent</p>
          </div>
          <div className="border-2 border-border bg-card p-8">
            <p className="text-4xl sm:text-5xl font-black text-accent mb-2">0</p>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Trust</p>
          </div>
        </div>
      </div>
    </section>
  )
}
