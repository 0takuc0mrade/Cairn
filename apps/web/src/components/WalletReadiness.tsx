import { AlertCircle, CheckCircle2, ExternalLink, Wallet } from 'lucide-react';
import { CAIRN_PACKAGE_ID } from '../lib/constants';

interface WalletReadinessProps {
  address?: string | null;
  chains?: readonly string[];
}

export function WalletReadiness({ address, chains = [] }: WalletReadinessProps) {
  const connected = Boolean(address);
  const hasTestnet = chains.length === 0 || chains.includes('sui:testnet');
  const packageConfigured = CAIRN_PACKAGE_ID.startsWith('0x');

  return (
    <section className="readiness-panel" aria-label="Wallet readiness">
      <div className="readiness-item">
        {connected ? <CheckCircle2 size={18} /> : <Wallet size={18} />}
        <div>
          <strong>{connected ? 'Wallet connected' : 'Connect wallet'}</strong>
          <span>{connected ? shortAddress(address!) : 'Use a Sui wallet on Testnet.'}</span>
        </div>
      </div>

      <div className="readiness-item">
        {hasTestnet ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        <div>
          <strong>{hasTestnet ? 'Testnet ready' : 'Switch to Testnet'}</strong>
          <span>Demo transactions require Sui Testnet.</span>
        </div>
      </div>

      <div className="readiness-item">
        {packageConfigured ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        <div>
          <strong>{packageConfigured ? 'Contract configured' : 'Rehearsal mode'}</strong>
          <span>{packageConfigured ? shortAddress(CAIRN_PACKAGE_ID) : 'Set VITE_CAIRN_PACKAGE_ID after publish.'}</span>
        </div>
      </div>

      <a className="faucet-link" href="https://faucet.sui.io/" target="_blank" rel="noreferrer">
        Testnet faucet <ExternalLink size={14} />
      </a>
    </section>
  );
}

function shortAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
