# Cairn - Verifiable Policy & Memory Layer Landing Page

A premium, editorial-style landing page for Cairn, the verifiable policy and memory layer for autonomous financial agents on Sui and Walrus.

## Design Philosophy

**Dark Editorial Protocol Aesthetic** with a focus on clarity and sophistication:
- Deep ink navy background (#0f1419)
- Off-white panels and text (#f0edeb)
- Slate gray and muted stone tones
- Electric Sui-blue accents (#0ea5e9)
- Amber/moss-green signal highlights (#d4a574)

## Architecture

### Pages & Components

- **`app/page.tsx`** - Main landing page combining all sections
- **`components/hero.tsx`** - Hero section with CairnIllustration
- **`components/cairn-illustration.tsx`** - Custom SVG illustration with animated checkpoints
- **`components/why-boundaries.tsx`** - "Why agents need boundaries" section with 4-card grid
- **`components/how-it-works.tsx`** - 4-step flow visualization
- **`components/demo-scenario.tsx`** - Interactive timeline demo
- **`components/architecture.tsx`** - Sui + Walrus integration layer
- **`components/final-cta.tsx`** - Call-to-action with stats

### Styling

- **`app/globals.css`** - Custom design tokens for dark theme
  - Background: #0f1419
  - Foreground: #f0edeb
  - Primary: #0ea5e9
  - Accent: #d4a574
  - Uses Tailwind CSS v4 with theme variables

### Layout

- **`app/layout.tsx`** - Root layout with proper metadata
- Mobile-first responsive design
- Accessible semantic HTML with proper heading hierarchy
- Grid-based layout system

## Features

✓ Fully responsive (mobile, tablet, desktop)
✓ Custom SVG illustration with animated elements
✓ Premium button interactions and hover states
✓ Clean modular component structure
✓ Accessible color contrast ratios
✓ Grid-based layout with thick borders and panel design
✓ Timeline visualization with status indicators
✓ Multi-layer architecture visualization

## Color System

```
--background: #0f1419    (Deep ink navy)
--foreground: #f0edeb    (Off-white)
--primary: #0ea5e9       (Electric blue)
--accent: #d4a574        (Amber/moss-green)
--secondary: #6b7280     (Slate gray)
--muted: #374151         (Stone tone)
--border: #2d3748        (Dark border)
```

## Typography

- **Headings**: Geist Sans, bold weights, tight line height (1.2)
- **Body**: Geist Sans, 16px base, leading-relaxed (1.625)
- **Mono**: Geist Mono, used for technical labels and timestamps

## Sections

1. **Hero** - Title, headline, description, CTAs, and custom cairn illustration
2. **Why Boundaries** - 4 cards explaining agent boundary needs
3. **How It Works** - 4-step numbered flow with details
4. **Demo Scenario** - Live timeline showing a trading agent execution
5. **Architecture** - Sui + Walrus integration layers with key points
6. **Final CTA** - Call-to-action with stats and contact

## Development

```bash
pnpm dev        # Start dev server at http://localhost:3000
pnpm build      # Build for production
pnpm start      # Start production server
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Notes

- The SVG illustration uses CSS animations for pulsing checkpoint markers
- All sections are optimized for mobile with proper spacing and typography scaling
- Buttons have consistent hover and active states
- Timeline uses subtle color indicators for status changes
- No external images required (all illustration is SVG-based)
