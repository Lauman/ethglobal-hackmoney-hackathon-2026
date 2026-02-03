import { keccak_256 } from '@noble/hashes/sha3.js';
import type { ReclaimProof } from './reclaim';

const encoder = new TextEncoder();

/**
 * Generate a privacy-preserving nullifier from userId and wallet address.
 * Uses the userId from the auth proof (cryptographically proven)
 * instead of userNo (user input) for stronger security.
 */
export function generateNullifier(userId: string, walletAddress: string): Uint8Array {
  if (!userId || !walletAddress) {
    throw new Error('userId and walletAddress are required');
  }

  const preimage = `${userId}:${walletAddress.toLowerCase()}`;
  return keccak_256(encoder.encode(preimage));
}

/**
 * Generate a proof hash from the auth Reclaim proof.
 */
export function generateProofHash(authProof: ReclaimProof): Uint8Array {
  return keccak_256(encoder.encode(authProof.identifier || ''));
}

/**
 * Convert Uint8Array to hex string (for display)
 */
export function bytesToHex(bytes: Uint8Array): string {
  return '0x' + Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}
