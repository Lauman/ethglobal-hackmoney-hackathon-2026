export interface ReputationData {
  userNo: string;           // For nullifier only, NOT stored on-chain
  completionRate: number;   // 0-100 percentage
  positiveRate: number;     // 0-100 percentage
  monthlyOrders: number;
  merchantVerified: boolean;
  merchantTier: string;     // "MASS_MERCHANT", "PRO_MERCHANT", or ""
  userGrade: number;
  accountActive: boolean;
}

export interface AttestationData {
  nullifier: Uint8Array;
  completionRate: number;
  positiveRate: number;
  monthlyOrders: number;
  merchantVerified: boolean;
  merchantTier: string;
  userGrade: number;
  accountActive: boolean;
  proofHash: Uint8Array;
}

export interface ReclaimOnChainProofData {
  provider: string;
  parameters: string;
  context: string;
  identifier: string;
  owner: string;
  epoch: string;
  timestampS: string;
  signatures: Uint8Array[];
}

export interface MintResult {
  txDigest: string;
  attestationId: string;
  explorerUrl: string;
}

export interface AuthProofData {
  userId: string;
  userEmail: string;
  kycStatus: string;
}

export type FlowStep =
  | 'connect'
  | 'form'
  | 'auth-verifying'
  | 'fetching-reputation'
  | 'review'
  | 'mint'
  | 'success';
