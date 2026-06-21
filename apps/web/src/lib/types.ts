export type DecisionStatus = 'allowed' | 'approval_required' | 'blocked';
export type IntentStatus = 'draft' | 'allowed' | 'approval_required' | 'blocked' | 'approved' | 'executed';
export type TrailKind = 'policy' | 'intent' | 'evidence' | 'blocked' | 'approval' | 'receipt';

export interface Supplier {
  name: string;
  payee: string;
}

export interface Policy {
  id: string;
  owner: string;
  agent: string;
  approver: string;
  maxAutoPayMist: bigint;
  approvedSuppliers: Supplier[];
  active: boolean;
}

export interface DemoInvoice {
  id: string;
  supplier: string;
  payee: string;
  amountSui: number;
  rawText: string;
  receivedAt: string;
}

export interface AgentDecision {
  status: DecisionStatus;
  risk: 'Low' | 'Medium' | 'High';
  recommendation: string;
  reason: string;
  matchedPolicyFacts: string[];
}

export interface WalrusReference {
  blobId: string;
  blobObjectId?: string;
  aggregatorUrl: string;
  publisherUrl: string;
  digest: string;
}

export interface EvidenceBundle {
  version: 'cairn.evidence.v1';
  createdAt: string;
  invoice: DemoInvoice;
  policySnapshot: {
    maxAutoPayMist: string;
    maxAutoPaySui: string;
    approvedSuppliers: Supplier[];
    owner: string;
    agent: string;
    approver: string;
  };
  decision: AgentDecision;
  result: {
    status: IntentStatus;
    action: string;
    reason: string;
  };
}

export interface TrailItem {
  id: string;
  kind: TrailKind;
  title: string;
  summary: string;
  status: IntentStatus | 'stored' | 'created';
  timestamp: string;
  suiObjectId?: string;
  txDigest?: string;
  walrus?: WalrusReference;
}

export interface ChainActionResult {
  txDigest?: string;
  objectId?: string;
  localOnly: boolean;
}
