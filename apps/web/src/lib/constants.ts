import type { DemoInvoice, Policy } from './types';

export const MIST_PER_SUI = 1_000_000_000n;
export const CAIRN_PACKAGE_ID = import.meta.env.VITE_CAIRN_PACKAGE_ID ?? '';

export const WALRUS_PUBLISHER_URL =
  'https://publisher.walrus-testnet.walrus.space';
export const WALRUS_AGGREGATOR_URL =
  'https://aggregator.walrus-testnet.walrus.space';

export const ACME_PAYEE =
  '0x0000000000000000000000000000000000000000000000000000000000000ace';

export const demoPolicy: Policy = {
  id: 'local-policy-demo',
  owner: '0xowner',
  agent: '0xagent',
  approver: '0xapprover',
  maxAutoPayMist: 500n * MIST_PER_SUI,
  approvedSuppliers: [
    {
      name: 'Acme Supplies',
      payee: ACME_PAYEE
    }
  ],
  active: true
};

export const demoInvoices: DemoInvoice[] = [
  {
    id: 'INV-001',
    supplier: 'Acme Supplies',
    payee: ACME_PAYEE,
    amountSui: 420,
    receivedAt: '2026-06-18T09:00:00.000Z',
    rawText:
      'Invoice INV-001 from Acme Supplies for office materials. Total due: 420 SUI. Payee: Acme Supplies.'
  },
  {
    id: 'INV-002',
    supplier: 'Acme Supplies',
    payee: ACME_PAYEE,
    amountSui: 1200,
    receivedAt: '2026-06-18T09:10:00.000Z',
    rawText:
      'Invoice INV-002 from Acme Supplies for quarterly equipment replenishment. Total due: 1,200 SUI. Payee: Acme Supplies.'
  }
];

export function suiToMist(amountSui: number): bigint {
  return BigInt(Math.round(amountSui * Number(MIST_PER_SUI)));
}

export function formatSui(mist: bigint): string {
  const whole = mist / MIST_PER_SUI;
  const fractional = mist % MIST_PER_SUI;
  if (fractional === 0n) return `${whole.toString()} SUI`;
  return `${whole.toString()}.${fractional.toString().padStart(9, '0').replace(/0+$/, '')} SUI`;
}
