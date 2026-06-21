import type { DemoInvoice, Policy } from './types.js'

export const MIST_PER_SUI = BigInt(1_000_000_000)
export const DEMO_CHAIN_MIST_PER_DISPLAY_SUI = BigInt(10_000)
export const DEFAULT_WALRUS_PUBLISHER_URL = 'https://publisher.walrus-testnet.walrus.space'
export const DEFAULT_WALRUS_AGGREGATOR_URL = 'https://aggregator.walrus-testnet.walrus.space'
export const ACME_PAYEE = '0x0000000000000000000000000000000000000000000000000000000000000ace'

export const demoPolicy: Policy = {
  id: 'local-policy-demo',
  owner: '0xowner',
  agent: '0xagent',
  approver: '0xapprover',
  maxAutoPayMist: BigInt(500) * MIST_PER_SUI,
  approvedSuppliers: [{ name: 'Acme Supplies', payee: ACME_PAYEE }],
  active: true,
}

export const demoInvoices: DemoInvoice[] = [
  {
    id: 'INV-001',
    supplier: 'Acme Supplies',
    payee: ACME_PAYEE,
    amountSui: 420,
    receivedAt: '2026-06-18T09:00:00.000Z',
    rawText: 'Invoice INV-001 from Acme Supplies for office materials. Total due: 420 SUI.',
  },
  {
    id: 'INV-002',
    supplier: 'Acme Supplies',
    payee: ACME_PAYEE,
    amountSui: 1200,
    receivedAt: '2026-06-18T09:10:00.000Z',
    rawText: 'Invoice INV-002 from Acme Supplies for quarterly equipment replenishment. Total due: 1,200 SUI.',
  },
]

export function suiToMist(amountSui: number): bigint {
  return BigInt(Math.round(amountSui * Number(MIST_PER_SUI)))
}

export function displaySuiToChainMist(amountSui: number, mistPerDisplaySui = MIST_PER_SUI): bigint {
  return BigInt(Math.round(amountSui * Number(mistPerDisplaySui)))
}

export function scaleDisplayMistToChainMist(displayMist: bigint, mistPerDisplaySui = MIST_PER_SUI): bigint {
  return (displayMist * mistPerDisplaySui) / MIST_PER_SUI
}

export function formatSui(mist: bigint): string {
  const whole = mist / MIST_PER_SUI
  const fractional = mist % MIST_PER_SUI
  if (fractional === BigInt(0)) return `${whole.toString()} SUI`
  return `${whole.toString()}.${fractional.toString().padStart(9, '0').replace(/0+$/, '')} SUI`
}
