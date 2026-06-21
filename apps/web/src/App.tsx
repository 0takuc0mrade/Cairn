import {
  ConnectButton,
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient
} from '@mysten/dapp-kit';
import { Landmark } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DecisionPanel } from './components/DecisionPanel';
import { InvoiceQueue } from './components/InvoiceQueue';
import { PolicyPanel } from './components/PolicyPanel';
import { TrailTimeline } from './components/TrailTimeline';
import { WalletReadiness } from './components/WalletReadiness';
import { CAIRN_PACKAGE_ID, demoInvoices, demoPolicy } from './lib/constants';
import { evaluateInvoice } from './lib/agent';
import { createEvidenceBundle } from './lib/evidence';
import {
  approveAndExecuteOnSui,
  createPolicyOnSui,
  executeAllowedPaymentOnSui,
  isLiveChainReady,
  submitIntentOnSui
} from './lib/sui';
import { storeEvidenceOnWalrus } from './lib/walrus';
import type { AgentDecision, DemoInvoice, Policy, TrailItem, WalrusReference } from './lib/types';

interface PendingApproval {
  invoice: DemoInvoice;
  decision: AgentDecision;
  intentObjectId: string;
  evidence: WalrusReference;
}

export function App() {
  const currentAccount = useCurrentAccount();
  const suiClient = useSuiClient();
  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const [policyObjectId, setPolicyObjectId] = useState<string>();
  const [runningInvoiceId, setRunningInvoiceId] = useState<string>();
  const [creatingPolicy, setCreatingPolicy] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<DemoInvoice>();
  const [activeDecision, setActiveDecision] = useState<AgentDecision>();
  const [pendingApproval, setPendingApproval] = useState<PendingApproval>();
  const [error, setError] = useState<string>();
  const [trail, setTrail] = useState<TrailItem[]>([
    {
      id: 'origin',
      kind: 'policy',
      title: 'Cairn policy drafted',
      summary: 'Agent may pay Acme Supplies up to 500 SUI. Higher amounts require approval.',
      status: 'draft',
      timestamp: new Date().toISOString()
    }
  ]);

  const policy = useMemo<Policy>(() => {
    const owner = currentAccount?.address ?? demoPolicy.owner;
    return {
      ...demoPolicy,
      owner,
      agent: owner,
      approver: owner
    };
  }, [currentAccount?.address]);

  const walletChains = currentAccount?.chains ?? [];
  const liveReady = isLiveChainReady(currentAccount?.address);
  const requiresWallet = CAIRN_PACKAGE_ID.startsWith('0x');
  const walletGateOpen = !requiresWallet || Boolean(currentAccount?.address);

  async function handleCreatePolicy() {
    setCreatingPolicy(true);
    setError(undefined);

    try {
      const result = await createPolicyOnSui(signAndExecuteWithDetails, policy, currentAccount?.address ?? '');
      const objectId = result.objectId ?? `local-policy-${crypto.randomUUID()}`;
      setPolicyObjectId(objectId);
      appendTrail({
        kind: 'policy',
        title: result.localOnly ? 'Policy marker prepared' : 'Policy created on Sui',
        summary: result.localOnly
          ? 'Policy is ready for rehearsal mode. Publish the package to anchor this object on Sui.'
          : 'Approved supplier and auto-pay threshold are now enforceable by the Cairn contract.',
        status: 'created',
        suiObjectId: objectId,
        txDigest: result.txDigest
      });
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setCreatingPolicy(false);
    }
  }

  async function handleRunInvoice(invoice: DemoInvoice) {
    if (!policyObjectId) {
      setError('Create the policy marker before running invoices.');
      return;
    }

    setRunningInvoiceId(invoice.id);
    setError(undefined);
    setActiveInvoice(invoice);
    setPendingApproval(undefined);

    try {
      const decision = evaluateInvoice(invoice, policy);
      setActiveDecision(decision);
      const status = decision.status === 'allowed' ? 'allowed' : decision.status;
      const evidence = await storeEvidenceOnWalrus(createEvidenceBundle(invoice, policy, decision, status));

      appendTrail({
        kind: 'evidence',
        title: `${invoice.id} evidence preserved`,
        summary: 'Invoice text, policy snapshot, and deterministic agent decision were stored on Walrus.',
        status: 'stored',
        timestamp: new Date().toISOString(),
        walrus: evidence
      });

      const intentResult = await submitIntentOnSui(
        signAndExecuteWithDetails,
        policyObjectId,
        invoice,
        evidence,
        currentAccount?.address
      );
      const intentObjectId = intentResult.objectId ?? `local-intent-${crypto.randomUUID()}`;

      appendTrail({
        kind: 'intent',
        title: `${invoice.id} payment intent recorded`,
        summary: `${invoice.amountSui.toLocaleString()} SUI to ${invoice.supplier}: ${decision.recommendation}.`,
        status,
        suiObjectId: intentObjectId,
        txDigest: intentResult.txDigest,
        walrus: evidence
      });

      if (decision.status === 'allowed') {
        const receipt = await executeAllowedPaymentOnSui(
          signAndExecuteWithDetails,
          policyObjectId,
          intentObjectId,
          invoice,
          evidence,
          currentAccount?.address
        );
        appendTrail({
          kind: 'receipt',
          title: `${invoice.id} auto-paid`,
          summary: `Cairn executed ${invoice.amountSui.toLocaleString()} SUI because policy allowed it.`,
          status: 'executed',
          suiObjectId: receipt.objectId,
          txDigest: receipt.txDigest,
          walrus: evidence
        });
      } else if (decision.status === 'approval_required') {
        setPendingApproval({ invoice, decision, intentObjectId, evidence });
        appendTrail({
          kind: 'blocked',
          title: `${invoice.id} auto-execution blocked`,
          summary: 'The amount exceeds the 500 SUI auto-pay limit. Manual approval is required.',
          status: 'approval_required',
          suiObjectId: intentObjectId,
          txDigest: intentResult.txDigest,
          walrus: evidence
        });
      } else {
        appendTrail({
          kind: 'blocked',
          title: `${invoice.id} blocked`,
          summary: decision.reason,
          status: 'blocked',
          suiObjectId: intentObjectId,
          txDigest: intentResult.txDigest,
          walrus: evidence
        });
      }
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setRunningInvoiceId(undefined);
    }
  }

  async function handleApproveAndExecute() {
    if (!pendingApproval || !policyObjectId) return;

    setRunningInvoiceId(pendingApproval.invoice.id);
    setError(undefined);

    try {
      const approvalEvidence = await storeEvidenceOnWalrus(
        createEvidenceBundle(pendingApproval.invoice, policy, pendingApproval.decision, 'approved')
      );
      const result = await approveAndExecuteOnSui(
        signAndExecuteWithDetails,
        policyObjectId,
        pendingApproval.intentObjectId,
        pendingApproval.invoice,
        approvalEvidence,
        currentAccount?.address
      );

      appendTrail({
        kind: 'approval',
        title: `${pendingApproval.invoice.id} manually approved`,
        summary: 'Owner approval was recorded before execution.',
        status: 'approved',
        suiObjectId: result.objectId,
        txDigest: result.txDigest,
        walrus: approvalEvidence
      });

      appendTrail({
        kind: 'receipt',
        title: `${pendingApproval.invoice.id} paid after approval`,
        summary: `Cairn executed ${pendingApproval.invoice.amountSui.toLocaleString()} SUI after manual approval.`,
        status: 'executed',
        suiObjectId: result.objectId,
        txDigest: result.txDigest,
        walrus: approvalEvidence
      });

      setPendingApproval(undefined);
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setRunningInvoiceId(undefined);
    }
  }

  function appendTrail(item: Omit<TrailItem, 'id' | 'timestamp'> & { timestamp?: string }) {
    setTrail((items) => [
      {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ...item
      },
      ...items
    ]);
  }

  async function signAndExecuteWithDetails(input: Parameters<typeof signAndExecuteTransaction>[0]) {
    const result = await signAndExecuteTransaction(input);
    if ('digest' in result && result.digest) {
      return suiClient.waitForTransaction({
        digest: result.digest,
        options: {
          showEffects: true,
          showObjectChanges: true
        }
      });
    }

    return result;
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">
            <Landmark size={22} />
          </div>
          <div>
            <span className="eyebrow">Cairn</span>
            <h1>Verifiable trail for autonomous financial agents</h1>
          </div>
        </div>
        <ConnectButton />
      </header>

      <WalletReadiness address={currentAccount?.address} chains={walletChains} />

      <section className="workspace-grid">
        <PolicyPanel
          policy={policy}
          onCreatePolicy={handleCreatePolicy}
          creating={creatingPolicy}
          policyObjectId={policyObjectId}
        />
        <InvoiceQueue
          invoices={demoInvoices}
          runningInvoiceId={runningInvoiceId}
          disabled={!policyObjectId || !walletGateOpen}
          onRun={handleRunInvoice}
        />
        <div>
          <DecisionPanel invoice={activeInvoice} decision={activeDecision} error={error} />
          {pendingApproval ? (
            <button
              className="approval-button"
              type="button"
              disabled={runningInvoiceId === pendingApproval.invoice.id || !walletGateOpen}
              onClick={handleApproveAndExecute}
            >
              Approve and execute {pendingApproval.invoice.id}
            </button>
          ) : null}
        </div>
      </section>

      <div className="mode-note">
        {liveReady
          ? 'Live Testnet mode: Sui transactions are built against the configured Cairn package.'
          : 'Rehearsal mode: Walrus evidence is live; Sui anchors use local IDs until a package ID and Testnet wallet are ready.'}
      </div>

      <TrailTimeline items={trail} />
    </main>
  );
}

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected Cairn error';
}
