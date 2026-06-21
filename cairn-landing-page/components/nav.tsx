import Link from 'next/link'

export function Nav() {
  return (
    <nav className="border-b-2 border-border bg-background/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 font-black text-xl text-foreground hover:text-primary transition-colors">
          <span>◆</span>
          <span>Cairn</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/#architecture"
            className="text-sm font-mono text-muted-foreground hover:text-foreground transition-colors"
          >
            Docs
          </Link>
          <Link
            href="/demo"
            className="text-sm font-mono font-black px-4 py-2 border-2 border-primary bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Demo
          </Link>
        </div>
      </div>
    </nav>
  )
}
