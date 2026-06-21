'use client'

import { ConnectButton, useCurrentAccount, useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit'
import {
  beginGoogleZkLogin,
  CairnClient,
  completeZkLogin,
  createEvidenceBundle,
  DEMO_CHAIN_MIST_PER_DISPLAY_SUI,
  demoInvoices,
  demoPolicy,
  displaySuiToChainMist,
  formatSui,
  isLiveChainReady,
  type AgentDecision,
  type DemoInvoice,
  type Policy,
  type TrailItem,
  type WalrusReference,
  type ZkLoginSession,
  type ZkLoginStart,
} from '@cairn/sdk'
import { ExternalLink, LogIn, LogOut, Play, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Nav } from '@/components/nav'

const CAIRN_PACKAGE_ID = process.env.NEXT_PUBLIC_CAIRN_PACKAGE_ID ?? ''
const ZKLOGIN_GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_ZKLOGIN_GOOGLE_CLIENT_ID ?? ''
const ZKLOGIN_REDIRECT_URL = process.env.NEXT_PUBLIC_ZKLOGIN_REDIRECT_URL ?? ''
const ZKLOGIN_DEV_SALT = process.env.NEXT_PUBLIC_ZKLOGIN_DEV_SALT ?? ''
const ZKLOGIN_PROVER_URL = process.env.NEXT_PUBLIC_ZKLOGIN_PROVER_URL ?? ''
const CAIRN_AGENT_ADDRESS = process.env.NEXT_PUBLIC_CAIRN_AGENT_ADDRESS ?? ''
const CAIRN_APPROVER_ADDRESS = process.env.NEXT_PUBLIC_CAIRN_APPROVER_ADDRESS ?? ''
const ZKLOGIN_PENDING_KEY = 'cairn.zklogin.pending'
const ZKLOGIN_AUTH_KEY = 'cairn.zklogin.auth'
const INITIAL_TRAIL_TIMESTAMP = '2026-06-18T09:00:00.000Z'

interface PendingApproval {
  invoice: DemoInvoice
  decision: AgentDecision
  intentObjectId: string
  evidence: WalrusReference
}

interface HumanAuth {
  provider: 'google'
  address: string
  subject: string
  email?: string
  name?: string
  issuer: string
  audience: string
  expiresAt?: number
  maxEpoch: number
  signedInAt: string
}

export default function DemoPage() {
  const account = useCurrentAccount()
  const suiClient = useSuiClient()
  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction()

  const [policyObjectId, setPolicyObjectId] = useState<string>()
  const [activeInvoice, setActiveInvoice] = useState<DemoInvoice>(demoInvoices[0])
  const [activeDecision, setActiveDecision] = useState<AgentDecision>()
  const [running, setRunning] = useState<string>()
  const [creatingPolicy, setCreatingPolicy] = useState(false)
  const [pendingApproval, setPendingApproval] = useState<PendingApproval>()
  const [error, setError] = useState<string>()
  const [humanAuth, setHumanAuth] = useState<HumanAuth>()
  const [zkLoginBusy, setZkLoginBusy] = useState(false)
  const [zkLoginMessage, setZkLoginMessage] = useState<string>()
  const [trail, setTrail] = useState<TrailItem[]>([
    {
      id: 'origin',
      kind: 'policy',
      title: 'Policy drafted',
      summary: 'Agent may pay Acme Supplies up to 500 SUI. Higher amounts require manual approval.',
      status: 'draft',
      timestamp: INITIAL_TRAIL_TIMESTAMP,
    },
  ])

  const policy = useMemo<Policy>(() => {
    const owner = account?.address ?? demoPolicy.owner
    return {
      ...demoPolicy,
      owner,
      agent: CAIRN_AGENT_ADDRESS || owner,
      approver: CAIRN_APPROVER_ADDRESS || owner,
    }
  }, [account?.address])

  const cairn = useMemo(
    () =>
      new CairnClient({
        packageId: CAIRN_PACKAGE_ID,
        chainMistPerDisplaySui: DEMO_CHAIN_MIST_PER_DISPLAY_SUI,
      }),
    [],
  )
  const liveReady = isLiveChainReady(CAIRN_PACKAGE_ID, account?.address)
  const walletReady = Boolean(account?.address)
  const packageReady = CAIRN_PACKAGE_ID.startsWith('0x')
  const zkLoginConfigured = Boolean(ZKLOGIN_GOOGLE_CLIENT_ID)
  const zkLoginSaltReady = Boolean(ZKLOGIN_DEV_SALT)
  const zkLoginProverReady = Boolean(ZKLOGIN_PROVER_URL)
  const humanSignedIn = Boolean(humanAuth)

  useEffect(() => {
    const storedAuth = readStoredHumanAuth()
    if (storedAuth) {
      setHumanAuth(storedAuth)
    }

    const params = new URLSearchParams(window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash)
    const search = new URLSearchParams(window.location.search)
    const jwt = params.get('id_token') ?? search.get('id_token')
    if (!jwt) return

    const pendingRaw = window.sessionStorage.getItem(ZKLOGIN_PENDING_KEY)
    if (!pendingRaw) {
      setZkLoginMessage('Google returned an ID token, but the ephemeral zkLogin session was not found. Start zkLogin again from this browser tab.')
      window.history.replaceState(null, '', window.location.pathname)
      return
    }

    if (!ZKLOGIN_DEV_SALT) {
      setZkLoginMessage('Google sign-in returned. Add NEXT_PUBLIC_ZKLOGIN_DEV_SALT to derive the Sui zkLogin address for this demo.')
      window.history.replaceState(null, '', window.location.pathname)
      return
    }

    try {
      const pending = JSON.parse(pendingRaw) as ZkLoginStart
      const session = completeZkLogin({
        jwt,
        salt: ZKLOGIN_DEV_SALT,
        ephemeralSecretKey: pending.ephemeralSecretKey,
        maxEpoch: pending.maxEpoch,
        randomness: pending.randomness,
      })
      const auth = humanAuthFromZkLoginSession(session)
      setHumanAuth(auth)
      window.sessionStorage.setItem(ZKLOGIN_AUTH_KEY, JSON.stringify(auth))
      setZkLoginMessage('Human signed in with Google through zkLogin. Agent actions still go through the SDK and policy boundary.')
      window.sessionStorage.removeItem(ZKLOGIN_PENDING_KEY)
      appendTrail({
        kind: 'policy',
        title: 'Human authenticated with zkLogin',
        summary: `${auth.email ?? auth.name ?? 'Google user'} maps to Sui address ${short(auth.address)}. This identity is for humans, not autonomous agents.`,
        status: 'created',
        suiObjectId: auth.address,
      })
    } catch (caught) {
      setZkLoginMessage(messageFrom(caught))
    } finally {
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  async function startZkLogin() {
    setZkLoginBusy(true)
    setZkLoginMessage(undefined)

    try {
      const redirectUrl = ZKLOGIN_REDIRECT_URL || `${window.location.origin}/demo`
      const start = await beginGoogleZkLogin({
        client: suiClient,
        googleClientId: ZKLOGIN_GOOGLE_CLIENT_ID,
        redirectUrl,
        scopes: ['openid', 'email', 'profile'],
        prompt: 'select_account',
      })
      window.sessionStorage.setItem(
        ZKLOGIN_PENDING_KEY,
        JSON.stringify({
          provider: start.provider,
          ephemeralSecretKey: start.ephemeralSecretKey,
          maxEpoch: start.maxEpoch,
          randomness: start.randomness,
          nonce: start.nonce,
          createdAt: start.createdAt,
        }),
      )
      window.location.assign(start.authorizationUrl)
    } catch (caught) {
      setZkLoginMessage(messageFrom(caught))
      setZkLoginBusy(false)
    }
  }

  function signOutHuman() {
    window.sessionStorage.removeItem(ZKLOGIN_AUTH_KEY)
    window.sessionStorage.removeItem(ZKLOGIN_PENDING_KEY)
    setHumanAuth(undefined)
    setZkLoginMessage('Signed out of the human zkLogin session.')
  }

  async function createPolicy() {
    setCreatingPolicy(true)
    setError(undefined)

    try {
      const result = await cairn.createPolicy({
        signAndExecute: signAndExecuteWithDetails,
        policy,
        owner: account?.address ?? '',
      })
      const objectId = result.objectId ?? `local-policy-${crypto.randomUUID()}`
      setPolicyObjectId(objectId)
      appendTrail({
        kind: 'policy',
        title: result.localOnly ? 'Policy marker prepared' : 'Policy created on Sui',
        summary: result.localOnly
          ? 'Rehearsal policy marker created locally.'
          : 'Approved supplier and auto-pay threshold are now enforceable by the Cairn Move package.',
        status: 'created',
        suiObjectId: objectId,
        txDigest: result.txDigest,
      })
    } catch (caught) {
      setError(messageFrom(caught))
    } finally {
      setCreatingPolicy(false)
    }
  }

  async function runInvoice(invoice: DemoInvoice) {
    if (!policyObjectId) {
      setError('Create the policy marker before running an invoice.')
      return
    }

    setRunning(invoice.id)
    setError(undefined)
    setActiveInvoice(invoice)
    setPendingApproval(undefined)

    try {
      const decision = cairn.evaluateInvoice(invoice, policy)
      setActiveDecision(decision)
      const status = decision.status === 'allowed' ? 'allowed' : decision.status
      const prepared = await cairn.preparePayment({
        signAndExecute: signAndExecuteWithDetails,
        policyObjectId,
        invoice,
        policy,
        owner: account?.address,
      })
      const intentResult = prepared.intent
      const intentObjectId = prepared.intentObjectId

      appendTrail({
        kind: 'evidence',
        title: `${invoice.id} evidence stored`,
        summary: 'Invoice text, policy snapshot, deterministic decision, and result were preserved on Walrus.',
        status: 'stored',
        walrus: prepared.evidence,
      })

      appendTrail({
        kind: 'intent',
        title: `${invoice.id} intent recorded`,
        summary: `${invoice.amountSui.toLocaleString()} SUI to ${invoice.supplier}: ${decision.recommendation}.`,
        status,
        suiObjectId: intentObjectId,
        txDigest: intentResult.txDigest,
        walrus: prepared.evidence,
      })

      if (decision.status === 'allowed') {
        const receipt = await cairn.executeAllowedPayment({
          signAndExecute: signAndExecuteWithDetails,
          policyObjectId,
          intentObjectId,
          invoice,
          evidence: prepared.evidence,
          owner: account?.address,
        })
        appendTrail({
          kind: 'receipt',
          title: `${invoice.id} auto-paid`,
          summary: 'Cairn executed the payment because the Sui policy allowed it.',
          status: 'executed',
          suiObjectId: receipt.objectId,
          txDigest: receipt.txDigest,
          walrus: prepared.evidence,
        })
      } else if (decision.status === 'approval_required') {
        setPendingApproval({ invoice, decision, intentObjectId, evidence: prepared.evidence })
        appendTrail({
          kind: 'blocked',
          title: `${invoice.id} auto-execution blocked`,
          summary: 'The invoice exceeds the 500 SUI auto-pay threshold and requires manual approval.',
          status: 'approval_required',
          suiObjectId: intentObjectId,
          txDigest: intentResult.txDigest,
          walrus: prepared.evidence,
        })
      } else {
        appendTrail({
          kind: 'blocked',
          title: `${invoice.id} blocked`,
          summary: decision.reason,
          status: 'blocked',
          suiObjectId: intentObjectId,
          txDigest: intentResult.txDigest,
          walrus: prepared.evidence,
        })
      }
    } catch (caught) {
      setError(messageFrom(caught))
    } finally {
      setRunning(undefined)
    }
  }

  async function approveAndExecute() {
    if (!pendingApproval || !policyObjectId) return
    setRunning(pendingApproval.invoice.id)
    setError(undefined)

    try {
      const approvalEvidence = await cairn.storeEvidence(
        createEvidenceBundle(pendingApproval.invoice, policy, pendingApproval.decision, 'approved'),
      )
      const result = await cairn.approveAndExecute({
        signAndExecute: signAndExecuteWithDetails,
        policyObjectId,
        intentObjectId: pendingApproval.intentObjectId,
        invoice: pendingApproval.invoice,
        evidence: approvalEvidence,
        owner: account?.address,
      })

      appendTrail({
        kind: 'approval',
        title: `${pendingApproval.invoice.id} approved`,
        summary: 'Manual approval was recorded before execution.',
        status: 'approved',
        suiObjectId: result.objectId,
        txDigest: result.txDigest,
        walrus: approvalEvidence,
      })
      appendTrail({
        kind: 'receipt',
        title: `${pendingApproval.invoice.id} paid after approval`,
        summary: 'Cairn executed the approved payment and attached the evidence reference.',
        status: 'executed',
        suiObjectId: result.objectId,
        txDigest: result.txDigest,
        walrus: approvalEvidence,
      })
      setPendingApproval(undefined)
    } catch (caught) {
      setError(messageFrom(caught))
    } finally {
      setRunning(undefined)
    }
  }

  function appendTrail(item: Omit<TrailItem, 'id' | 'timestamp'> & { timestamp?: string }) {
    setTrail((items) => [
      {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ...item,
      },
      ...items,
    ])
  }

  async function signAndExecuteWithDetails(input: Parameters<typeof signAndExecuteTransaction>[0]) {
    const result = await signAndExecuteTransaction(input)
    if ('digest' in result && result.digest) {
      return suiClient.waitForTransaction({
        digest: result.digest,
        options: {
          showEffects: true,
          showObjectChanges: true,
        },
      })
    }

    return result
  }

  return (
    <main className="min-h-screen bg-background demo-topography">
      <Nav />

      <section className="relative overflow-hidden border-b border-border/80 bg-card/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <CairnGlyph />
                <div>
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Cairn Demo Console</p>
                  <h1 className="text-2xl sm:text-3xl font-black text-foreground leading-tight">Policy Trail</h1>
                </div>
              </div>
              <p className="text-sm text-muted-foreground max-w-2xl">
                Humans authenticate with zkLogin. Agents act inside policy. Every decision leaves a verifiable trail.
              </p>
              <div className="flex flex-wrap gap-2">
                <StatusChip label="Human" ready={humanSignedIn} value={humanAuth ? (humanAuth.email ?? short(humanAuth.address)) : 'Google'} />
                <StatusChip label="Package" ready={packageReady} value={packageReady ? short(CAIRN_PACKAGE_ID) : 'Missing'} />
                <StatusChip label="Signer" ready={walletReady} value={account?.address ? short(account.address) : 'Wallet fallback'} />
                <StatusChip label="Prover" ready={zkLoginProverReady} value={zkLoginProverReady ? 'Ready' : 'Later'} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              {humanSignedIn ? (
                <button
                  type="button"
                  onClick={signOutHuman}
                  className="inline-flex items-center justify-center gap-2 border border-border bg-background/70 hover:bg-foreground/5 text-foreground font-black px-4 py-3 text-sm transition-colors shadow-sm"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startZkLogin}
                  disabled={zkLoginBusy || !zkLoginConfigured}
                  className="inline-flex items-center justify-center gap-2 border border-primary bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-black px-4 py-3 text-sm transition-colors shadow-sm"
                >
                  <LogIn size={16} />
                  {zkLoginBusy ? 'Opening Google...' : 'Sign in with Google'}
                </button>
              )}
              <div className="min-w-40 wallet-compact">
                <ConnectButton />
              </div>
            </div>
          </div>
          {zkLoginMessage ? <p className="mt-4 text-sm text-muted-foreground">{zkLoginMessage}</p> : null}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)_430px] gap-5 items-start">
          <aside className="space-y-5 xl:sticky xl:top-24 self-start">
            <Panel title="Policy">
              <div className="space-y-4">
                <Metric label="Supplier" value={policy.approvedSuppliers[0]?.name ?? 'None'} />
                <Metric label="Auto-pay limit" value={formatSui(policy.maxAutoPayMist)} />
                <Metric label="Human" value={humanAuth ? (humanAuth.email ?? short(humanAuth.address)) : 'Google sign-in'} />
                <Metric label="Agent" value={short(policy.agent)} />
                <Metric label="Approver" value={short(policy.approver)} />
                <Metric label="Execution" value={walletReady ? 'Live signer' : 'Rehearsal mode'} />
                <button
                  type="button"
                  onClick={createPolicy}
                  disabled={creatingPolicy}
                  className="inline-flex w-full items-center justify-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-black px-5 py-4 border border-primary text-sm transition-colors shadow-sm"
                >
                  <ShieldCheck size={16} />
                  {policyObjectId
                    ? 'Policy Anchored'
                    : creatingPolicy
                      ? 'Creating Policy...'
                      : walletReady
                        ? 'Create Policy'
                        : 'Create Policy Marker'}
                </button>
              </div>
            </Panel>

            <Panel title="Invoices">
              <div className="divide-y divide-border -mx-5 -my-5">
                {demoInvoices.map((invoice) => (
                  <button
                    type="button"
                    key={invoice.id}
                    onClick={() => setActiveInvoice(invoice)}
                    className={`w-full text-left px-5 py-4 transition-colors ${
                      activeInvoice.id === invoice.id
                        ? 'invoice-active bg-primary/10 border-l-4 border-l-primary'
                        : 'hover:bg-foreground/5 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-xs text-muted-foreground mb-1">{invoice.id}</p>
                        <p className="font-black text-foreground">{invoice.supplier}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-black text-xl text-primary">{invoice.amountSui.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">SUI</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{invoice.rawText}</p>
                  </button>
                ))}
              </div>
            </Panel>

            <button
              type="button"
              onClick={() => runInvoice(activeInvoice)}
              disabled={!policyObjectId || running === activeInvoice.id}
              className="inline-flex w-full items-center justify-center gap-2 bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-accent-foreground font-black px-5 py-4 border border-accent text-sm transition-colors shadow-sm"
            >
              <Play size={16} />
              {running === activeInvoice.id ? 'Running Flow...' : `Run ${activeInvoice.id}`}
            </button>

            {pendingApproval ? (
              <button
                type="button"
                onClick={approveAndExecute}
                disabled={running === pendingApproval.invoice.id}
                className="inline-flex w-full items-center justify-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground font-black px-5 py-4 border border-primary text-sm transition-colors shadow-sm"
              >
                <ShieldCheck size={16} />
                Approve & Execute {pendingApproval.invoice.id}
              </button>
            ) : null}
          </aside>

          <div className="space-y-5">
            {error ? (
              <div className="border border-destructive/50 bg-destructive/10 px-5 py-4 text-sm text-foreground font-mono">
                {error}
              </div>
            ) : null}

            <Panel title="Selected Invoice">
              <div className="space-y-4">
                <Metric label="Invoice" value={activeInvoice.id} />
                <Metric label="Supplier" value={activeInvoice.supplier} />
                <Metric label="Amount" value={`${activeInvoice.amountSui.toLocaleString()} SUI`} />
                <Metric label="Testnet transfer" value={formatSui(displaySuiToChainMist(activeInvoice.amountSui, DEMO_CHAIN_MIST_PER_DISPLAY_SUI))} />
                <Metric label="Policy object" value={policyObjectId ? short(policyObjectId) : 'Not created'} />
              </div>
            </Panel>

            <Panel title="Agent Evaluation">
              {activeDecision ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`inline-block px-3 py-2 border font-mono text-xs font-black ${statusClass(activeDecision.status)}`}>
                      {activeDecision.recommendation}
                    </span>
                    <span className="text-sm text-muted-foreground">Risk: {activeDecision.risk}</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{activeDecision.reason}</p>
                  <div className="space-y-3">
                    {activeDecision.matchedPolicyFacts.map((fact) => (
                      <p key={fact} className="text-sm font-mono text-foreground border-l-2 border-primary pl-3">
                        {fact}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="min-h-40 flex items-center">
                  <p className="text-muted-foreground leading-relaxed">
                    Select an invoice and run the policy flow.
                  </p>
                </div>
              )}
            </Panel>

            <Panel title="Execution State">
              <div className="space-y-4">
                <Metric label="Mode" value={liveReady ? 'Live Testnet' : 'Waiting for signer'} />
                <Metric label="Scale" value="1 demo SUI = 0.00001 test SUI" />
                <Metric label="Human auth" value={humanAuth ? short(humanAuth.address) : 'Not signed in'} />
                <Metric label="Agent access" value={CAIRN_AGENT_ADDRESS ? 'Separate agent' : 'Owner fallback'} />
              </div>
            </Panel>
          </div>

          <div className="xl:sticky xl:top-24 self-start">
            <Panel title="Verifiable Trail">
              <div className="relative min-h-[560px]">
                <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />
                <div className="space-y-4">
                  {trail.map((item) => (
                    <article key={item.id} className="relative pl-10">
                      <div className="absolute left-0 top-1.5 h-6 w-6 border border-primary bg-background flex items-center justify-center text-primary text-xs font-black">
                        ◆
                      </div>
                      <div className={`border p-4 ${trailCardClass(item.status)}`}>
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-2">
                          <div>
                            <p className="text-xs font-mono text-muted-foreground">{formatTrailTime(item.timestamp)}</p>
                            <h2 className="text-lg font-black text-foreground">{item.title}</h2>
                          </div>
                          <span className={`w-fit px-3 py-1 border font-mono text-xs font-black ${statusClass(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{item.summary}</p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {item.txDigest ? <CodeRef label="tx" value={item.txDigest} /> : null}
                          {item.suiObjectId ? <CodeRef label="object" value={item.suiObjectId} /> : null}
                          {item.walrus ? (
                            <a
                              href={item.walrus.aggregatorUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 px-3 py-2 border border-border bg-foreground/5 text-primary font-mono text-xs font-black"
                            >
                              Walrus blob <ExternalLink size={13} />
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </Panel>
          </div>
        </div>
      </section>
    </main>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="cairn-panel border border-border bg-card p-0 overflow-hidden">
      <div className="panel-heading bg-foreground/5 border-b border-border px-5 py-3">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">{title}</p>
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

function CairnGlyph() {
  return (
    <div className="cairn-glyph" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l border-border pl-4">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">{label}</p>
      <p className="font-black text-foreground break-all">{value}</p>
    </div>
  )
}

function StatusChip({ label, ready, value }: { label: string; ready: boolean; value: string }) {
  return (
    <span className="status-chip inline-flex items-center gap-2 border border-border bg-background/60 px-3 py-2 text-xs font-mono text-muted-foreground">
      <span className={`h-2 w-2 ${ready ? 'bg-primary' : 'bg-accent'}`} />
      {label}: <span className="text-foreground">{value}</span>
    </span>
  )
}

function ReadinessRow({ label, ready, detail }: { label: string; ready: boolean; detail: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-border pt-4">
      <div>
        <p className="text-sm font-black text-foreground">{label}</p>
        <p className="text-xs font-mono text-muted-foreground mt-1 break-all">{detail}</p>
      </div>
      <span className={`text-xs font-mono font-black px-2 py-1 border ${ready ? 'text-primary border-primary' : 'text-accent border-accent'}`}>
        {ready ? 'READY' : 'WAIT'}
      </span>
    </div>
  )
}

function CodeRef({ label, value }: { label: string; value: string }) {
  return (
    <span title={value} className="px-3 py-2 border border-border bg-foreground/5 text-foreground font-mono text-xs">
      {label}: {short(value)}
    </span>
  )
}

function statusClass(status: string) {
  if (status === 'executed' || status === 'approved' || status === 'allowed') return 'text-primary border-primary bg-primary/10'
  if (status === 'approval_required') return 'text-accent border-accent bg-accent/10'
  if (status === 'blocked') return 'text-destructive border-destructive bg-destructive/10'
  return 'text-muted-foreground border-border bg-foreground/5'
}

function trailCardClass(status: string) {
  if (status === 'executed' || status === 'approved' || status === 'allowed') {
    return 'trail-card trail-card-good border-primary/45'
  }
  if (status === 'approval_required') return 'trail-card trail-card-warn border-accent/55'
  if (status === 'blocked') return 'trail-card trail-card-bad border-destructive/55'
  return 'trail-card border-border'
}

function short(value: string) {
  return `${value.slice(0, 8)}...${value.slice(-6)}`
}

function formatTrailTime(timestamp: string) {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return timestamp
  return date.toISOString().slice(11, 19)
}

function readStoredHumanAuth(): HumanAuth | undefined {
  try {
    const raw = window.sessionStorage.getItem(ZKLOGIN_AUTH_KEY)
    if (!raw) return undefined

    const auth = JSON.parse(raw) as HumanAuth
    if (auth.expiresAt && Date.now() >= auth.expiresAt * 1000) {
      window.sessionStorage.removeItem(ZKLOGIN_AUTH_KEY)
      return undefined
    }

    return auth
  } catch {
    window.sessionStorage.removeItem(ZKLOGIN_AUTH_KEY)
    return undefined
  }
}

function humanAuthFromZkLoginSession(session: ZkLoginSession): HumanAuth {
  const claims = session.decodedJwt as Record<string, unknown>
  return {
    provider: 'google',
    address: session.address,
    subject: session.decodedJwt.sub,
    email: stringClaim(claims.email),
    name: stringClaim(claims.name),
    issuer: session.decodedJwt.iss,
    audience: session.decodedJwt.aud,
    expiresAt: numberClaim(claims.exp),
    maxEpoch: session.maxEpoch,
    signedInAt: new Date().toISOString(),
  }
}

function stringClaim(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function numberClaim(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected Cairn error'
}
