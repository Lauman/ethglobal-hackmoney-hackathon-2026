import type { ReclaimOnChainProofData, AuthProofData, ReputationData } from './types';

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 60;

export interface ReclaimProof {
  identifier?: string;
  claimData?: {
    provider?: string;
    parameters?: string;
    context?: string;
    owner?: string;
    timestampS?: number;
    epoch?: number;
  };
  signatures?: string[];
}

export function isReclaimProof(value: unknown): value is ReclaimProof {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  if (obj.claimData !== undefined && typeof obj.claimData !== 'object') return false;
  return true;
}

/**
 * Create a proof request for authenticated Binance session via API route.
 * The user logs into Binance to prove account ownership.
 * Extracts: userId, userEmail, kycStatus.
 */
export async function createAuthProofRequest(): Promise<{
  requestUrl: string;
  statusUrl: string;
}> {
  const response = await fetch('/api/proof/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const error = await response.json();
      message = error.error || message;
    } catch {
      // Response was not JSON
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Parse auth data from the Reclaim proof.
 * The auth provider ("Binance: User ID & Total Balance") extracts
 * userId, userEmail, and kycStatus from the logged-in session.
 */
export function parseAuthProofData(proof: ReclaimProof): AuthProofData {
  let context: Record<string, unknown> = {};
  try {
    context = JSON.parse(proof.claimData?.context || '{}');
  } catch {
    throw new Error('Failed to parse auth proof data. The proof context is malformed.');
  }
  const params = (context.extractedParameters || {}) as Record<string, string>;

  return {
    userId: params.userId || '',
    userEmail: params.userEmail || '',
    kycStatus: params.kycStatus || '0',
  };
}

/**
 * Fetch P2P reputation data from our server-side API.
 * The server calls the Binance P2P search endpoint and finds the user.
 */
export async function fetchReputationData(
  advertiserNo: string,
  fiat?: string,
): Promise<{
  found: boolean;
  data: ReputationData | null;
  message?: string;
}> {
  const response = await fetch('/api/reputation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ advertiserNo, fiat }),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const error = await response.json();
      message = error.error || message;
    } catch {
      // Response was not JSON
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Poll the status URL for proof completion.
 */
export async function waitForProof(statusUrl: string, signal?: AbortSignal): Promise<ReclaimProof> {
  let attempts = 0;

  while (attempts < MAX_POLL_ATTEMPTS) {
    if (signal?.aborted) {
      throw new Error('Proof generation was cancelled.');
    }

    try {
      const response = await fetch(statusUrl, { signal });
      const data = await response.json();

      if (data.session?.proofs && data.session.proofs.length > 0) {
        const proof = data.session.proofs[0];
        if (!isReclaimProof(proof)) {
          throw new Error('Invalid proof format received.');
        }
        return proof;
      }

      if (data.session?.statusV2 === 'PROOF_GENERATION_FAILED') {
        throw new Error('Proof generation failed. Please try again.');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      if (error instanceof Error && error.message !== 'Failed to fetch') throw error;
    }

    await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));
    attempts++;
  }

  throw new Error('Proof generation timed out. Please try again.');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/**
 * Extract on-chain proof data from a Reclaim proof for Sui submission.
 */
export function extractOnChainProofData(proof: ReclaimProof): ReclaimOnChainProofData {
  return {
    provider: proof.claimData?.provider || 'http',
    parameters: proof.claimData?.parameters || '',
    context: proof.claimData?.context || '',
    identifier: proof.identifier || '',
    owner: proof.claimData?.owner || '',
    epoch: String(proof.claimData?.epoch ?? ''),
    timestampS: String(proof.claimData?.timestampS ?? ''),
    signatures: (proof.signatures || []).map(sig => hexToBytes(sig)),
  };
}
