import { CairnIllustration } from './cairn-illustration'
import { Button } from './ui/button'
import Link from 'next/link'

export function Hero() {
  return (
    <section className="min-h-screen bg-background flex items-center relative overflow-hidden">
      {/* Background topographic lines */}
      <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none" viewBox="0 0 1200 800">
        <defs>
          <pattern id="topo" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M 0 50 Q 25 40 50 50 T 100 50" fill="none" stroke="currentColor" strokeWidth="0.5" />
            <path d="M 0 70 Q 25 60 50 70 T 100 70" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="1200" height="800" fill="url(#topo)" />
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left content - 7 columns */}
          <div className="lg:col-span-7 flex flex-col gap-12">
            {/* Microformat label */}
            <div className="inline-flex items-center gap-2 w-fit">
              <div className="h-2 w-2 bg-primary rounded-full"></div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Autonomous Finance Protocol</span>
            </div>

            {/* Title - Extra oversized */}
            <div>
              <h1 className="text-8xl lg:text-9xl font-black text-foreground leading-none mb-6 text-balance">
                Cairn
              </h1>
              <div className="flex items-center gap-4">
                <div className="h-1 w-32 bg-primary"></div>
                <span className="text-sm font-mono text-muted-foreground">Protocol v1</span>
              </div>
            </div>

            {/* Main headline */}
            <div className="space-y-6 max-w-xl">
              <h2 className="text-4xl sm:text-5xl font-bold text-foreground leading-tight">
                Verifiable autonomy.
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                AI agents operate inside enforceable policies on Sui. Every decision leaves an immutable audit trail on Walrus. Trust through proof, not blind faith.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href="/demo"
                className="inline-flex items-center justify-center bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-6 text-base border-2 border-primary rounded-none transition-colors"
              >
                Launch Demo →
              </Link>
              <Button
                variant="outline"
                className="border-2 border-foreground hover:bg-foreground hover:text-background text-foreground font-bold px-8 py-6 text-base rounded-none"
              >
                Read the Spec
              </Button>
            </div>

            {/* Trust statement */}
            <div className="pt-8 border-t-2 border-border">
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">Why builders choose Cairn</p>
              <div className="flex flex-col sm:flex-row gap-8">
                <div>
                  <p className="text-2xl font-black text-primary">100%</p>
                  <p className="text-xs text-muted-foreground">Verifiable</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-primary">∞</p>
                  <p className="text-xs text-muted-foreground">Permanent</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-primary">0</p>
                  <p className="text-xs text-muted-foreground">Trust Required</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Illustration - 5 columns */}
          <div className="hidden lg:flex lg:col-span-5 items-center justify-center">
            <div className="w-full h-[500px] border-2 border-border p-12 flex items-center justify-center bg-card">
              <CairnIllustration />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom divider */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
    </section>
  )
}
