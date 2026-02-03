import { Transaction } from '@mysten/sui/transactions';
import { bcs } from '@mysten/sui/bcs';
import type { AttestationData, ReclaimOnChainProofData } from './types';

const PACKAGE_ID = process.env.NEXT_PUBLIC_REPUTATION_PACKAGE_ID || '';
const REGISTRY_ID = process.env.NEXT_PUBLIC_NULLIFIER_REGISTRY_ID || '';
const NETWORK = (process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet') as 'testnet' | 'mainnet' | 'devnet';
const RECLAIM_PACKAGE_ID = process.env.NEXT_PUBLIC_RECLAIM_PACKAGE_ID || '';
const RECLAIM_MANAGER_ID = process.env.NEXT_PUBLIC_RECLAIM_MANAGER_ID || '';

/**
 * Get the explorer URL for a transaction or object
 */
export function getExplorerUrl(type: 'tx' | 'object', id: string): string {
  const baseUrl = NETWORK === 'mainnet'
    ? 'https://suiscan.xyz/mainnet'
    : `https://suiscan.xyz/${NETWORK}`;

  return type === 'tx'
    ? `${baseUrl}/tx/${id}`
    : `${baseUrl}/object/${id}`;
}

/**
 * Get contract configuration
 */
export function getContractConfig() {
  if (!PACKAGE_ID || !REGISTRY_ID) {
    throw new Error(
      'Contract not deployed. Set NEXT_PUBLIC_REPUTATION_PACKAGE_ID and NEXT_PUBLIC_NULLIFIER_REGISTRY_ID in .env.local'
    );
  }

  return {
    packageId: PACKAGE_ID,
    registryId: REGISTRY_ID,
    target: `${PACKAGE_ID}::binance_p2p::mint_attestation` as const,
  };
}

/**
 * Get Reclaim on-chain verification configuration
 */
export function getReclaimConfig() {
  if (!RECLAIM_PACKAGE_ID || !RECLAIM_MANAGER_ID) {
    throw new Error(
      'Reclaim not configured. Set NEXT_PUBLIC_RECLAIM_PACKAGE_ID and NEXT_PUBLIC_RECLAIM_MANAGER_ID in .env.local'
    );
  }

  return {
    packageId: RECLAIM_PACKAGE_ID,
    managerId: RECLAIM_MANAGER_ID,
  };
}

/**
 * Prepare the arguments for the mint transaction.
 * Returns data that can be used with any Transaction builder.
 */
export function prepareMintArgs(data: AttestationData) {
  return {
    nullifier: Array.from(data.nullifier),
    completionRate: data.completionRate,
    positiveRate: data.positiveRate,
    monthlyOrders: data.monthlyOrders,
    merchantVerified: data.merchantVerified,
    merchantTier: Array.from(new TextEncoder().encode(data.merchantTier)),
    userGrade: data.userGrade,
    accountActive: data.accountActive,
    proofHash: Array.from(data.proofHash),
  };
}

/**
 * Build TX1: Create an on-chain Reclaim Proof object.
 * Chains create_claim_info → create_claim_data → create_signed_claim → create_proof
 * in a single PTB. The resulting Proof is a shared object.
 */
export function buildCreateProofTx(proofData: ReclaimOnChainProofData): Transaction {
  const tx = new Transaction();
  const reclaim = getReclaimConfig();

  // Step 1: Create ClaimInfo (provider, parameters, context)
  const claimInfo = tx.moveCall({
    target: `${reclaim.packageId}::reclaim::create_claim_info`,
    arguments: [
      tx.pure.string(proofData.provider),
      tx.pure.string(proofData.parameters),
      tx.pure.string(proofData.context),
    ],
  });

  // Step 2: Create CompleteClaimData (identifier, owner, epoch, timestamp)
  const claimData = tx.moveCall({
    target: `${reclaim.packageId}::reclaim::create_claim_data`,
    arguments: [
      tx.pure.string(proofData.identifier),
      tx.pure.string(proofData.owner),
      tx.pure.string(proofData.epoch),
      tx.pure.string(proofData.timestampS),
    ],
  });

  // Step 3: Create SignedClaim (claimData + signatures as vector<vector<u8>>)
  const sigArrays = proofData.signatures.map(s => Array.from(s));
  const signedClaim = tx.moveCall({
    target: `${reclaim.packageId}::reclaim::create_signed_claim`,
    arguments: [
      claimData,
      tx.pure(bcs.vector(bcs.vector(bcs.u8())).serialize(sigArrays)),
    ],
  });

  // Step 4: Create Proof shared object on-chain
  tx.moveCall({
    target: `${reclaim.packageId}::reclaim::create_proof`,
    arguments: [claimInfo, signedClaim],
  });

  tx.setGasBudget(10_000_000);
  return tx;
}

/**
 * Build TX2: Verify the Reclaim proof and mint the attestation.
 * The Move contract calls reclaim::verify_proof internally,
 * so this just calls our mint_attestation with the proof + manager references.
 */
export function buildMintWithProofTx(
  proofObjectId: string,
  attestationData: AttestationData,
): Transaction {
  const tx = new Transaction();
  const config = getContractConfig();
  const reclaim = getReclaimConfig();
  const args = prepareMintArgs(attestationData);

  tx.moveCall({
    target: config.target,
    arguments: [
      tx.object(reclaim.managerId),          // ReclaimManager (shared)
      tx.object(proofObjectId),               // Proof (shared)
      tx.object(config.registryId),           // NullifierRegistry (shared)
      tx.pure.vector('u8', args.nullifier),
      tx.pure.u8(args.completionRate),
      tx.pure.u8(args.positiveRate),
      tx.pure.u32(args.monthlyOrders),
      tx.pure.bool(args.merchantVerified),
      tx.pure.vector('u8', args.merchantTier),
      tx.pure.u8(args.userGrade),
      tx.pure.bool(args.accountActive),
      tx.pure.vector('u8', args.proofHash),
    ],
  });

  tx.setGasBudget(20_000_000);
  return tx;
}

/**
 * Build a dev mint transaction that skips Reclaim proof verification.
 * The on-chain attestation will have merchant_tier = "DEV_TEST".
 */
export function buildDevMintTx(attestationData: AttestationData): Transaction {
  const tx = new Transaction();
  const config = getContractConfig();
  const args = prepareMintArgs(attestationData);

  tx.moveCall({
    target: `${config.packageId}::binance_p2p::mint_dev_attestation`,
    arguments: [
      tx.object(config.registryId),
      tx.pure.vector('u8', args.nullifier),
      tx.pure.u8(args.completionRate),
      tx.pure.u8(args.positiveRate),
      tx.pure.u32(args.monthlyOrders),
      tx.pure.bool(args.merchantVerified),
      tx.pure.u8(args.userGrade),
      tx.pure.bool(args.accountActive),
      tx.pure.vector('u8', args.proofHash),
    ],
  });

  tx.setGasBudget(20_000_000);
  return tx;
}

/**
 * Check if contract is configured
 */
export function isContractConfigured(): boolean {
  return Boolean(PACKAGE_ID && REGISTRY_ID);
}

/**
 * Check if Reclaim on-chain verification is configured
 */
export function isReclaimOnChainConfigured(): boolean {
  return Boolean(RECLAIM_PACKAGE_ID && RECLAIM_MANAGER_ID);
}

/**
 * Check if a nullifier has already been used on-chain.
 *
 * For MVP, we skip the on-chain check before minting since:
 * 1. The Move contract will reject duplicate nullifiers anyway
 * 2. This avoids complex devInspect API calls during development
 * 3. The error message from the contract is clear enough
 */
export async function checkNullifierUsed(_nullifier: Uint8Array): Promise<boolean> {
  if (!REGISTRY_ID || !PACKAGE_ID) {
    return false;
  }

  // For MVP, skip pre-check - the contract will validate
  return false;
}
