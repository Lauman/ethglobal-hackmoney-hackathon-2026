'use client';

import { useState } from 'react';
import { useSignAndExecuteTransaction, useCurrentAccount, useSuiClient } from '@mysten/dapp-kit';
import { buildCreateProofTx, buildMintWithProofTx, getExplorerUrl } from '@/lib/sui';
import { Spinner } from './Spinner';
import type { AttestationData, MintResult, ReclaimOnChainProofData } from '@/lib/types';

type MintStep = 'idle' | 'creating-proof' | 'minting';

interface MintButtonProps {
  attestationData: AttestationData;
  proofData: ReclaimOnChainProofData;
  onSuccess: (result: MintResult) => void;
  onError: (error: string) => void;
  disabled?: boolean;
}

export function MintButton({
  attestationData,
  proofData,
  onSuccess,
  onError,
  disabled,
}: MintButtonProps) {
  const account = useCurrentAccount();
  const suiClient = useSuiClient();
  const [mintStep, setMintStep] = useState<MintStep>('idle');

  const { mutateAsync: signAndExecuteAsync } = useSignAndExecuteTransaction({
    execute: async ({ bytes, signature }) =>
      await suiClient.executeTransactionBlock({
        transactionBlock: bytes,
        signature,
        options: {
          showRawEffects: true,
          showEffects: true,
        },
      }),
  });

  const isPending = mintStep !== 'idle';

  const handleMint = async () => {
    if (!account) {
      onError('Please connect your wallet first');
      return;
    }

    try {
      // TX1: Create Reclaim Proof on-chain
      setMintStep('creating-proof');
      const createProofTx = buildCreateProofTx(proofData);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const tx1Result = await signAndExecuteAsync({ transaction: createProofTx as any });

      // Extract the created Proof shared object ID from TX1
      const created = tx1Result.effects?.created || [];
      const proofObj = created.find((obj: { owner?: unknown }) => {
        return obj.owner && typeof obj.owner === 'object' && 'Shared' in obj.owner;
      });

      const proofObjectId = (proofObj as { reference?: { objectId?: string } })?.reference?.objectId;
      if (!proofObjectId) {
        throw new Error('Failed to create on-chain proof. No Proof object found in transaction result.');
      }

      // TX2: Verify proof + mint attestation
      setMintStep('minting');
      const mintTx = buildMintWithProofTx(proofObjectId, attestationData);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const tx2Result = await signAndExecuteAsync({ transaction: mintTx as any });

      // Extract the minted attestation object ID
      const mintedObjects = tx2Result.effects?.created || [];
      const attestation = mintedObjects.find((obj: { owner?: unknown }) => {
        return obj.owner && typeof obj.owner === 'object' && 'AddressOwner' in obj.owner;
      });

      const attestationId = (attestation as { reference?: { objectId?: string } })?.reference?.objectId || '';
      const result: MintResult = {
        txDigest: tx2Result.digest,
        attestationId,
        explorerUrl: attestationId
          ? getExplorerUrl('object', attestationId)
          : getExplorerUrl('tx', tx2Result.digest),
      };
      onSuccess(result);
    } catch (error) {
      console.error('Mint flow failed:', error);
      const msg = error instanceof Error ? error.message : 'Unknown error';

      if (msg.includes('ENullifierAlreadyUsed')) {
        onError('You have already minted an attestation with this wallet. Each Binance account can only be linked to one wallet.');
      } else if (msg.includes('EInvalidNullifierLength')) {
        onError('Invalid nullifier format. Please try again.');
      } else if (msg.includes('EInvalidRate')) {
        onError('Invalid reputation data. Please regenerate the proof.');
      } else if (msg.includes('Insufficient')) {
        onError('Insufficient SUI balance for gas. Please add SUI to your wallet.');
      } else if (msg.includes('Rejected') || msg.includes('rejected')) {
        onError('Transaction was rejected. Please try again.');
      } else {
        onError(`Transaction failed: ${msg}`);
      }
    } finally {
      setMintStep('idle');
    }
  };

  const buttonLabel = (() => {
    switch (mintStep) {
      case 'creating-proof':
        return (
          <span className="flex items-center justify-center gap-2">
            <Spinner />
            Step 1/2: Submitting Proof...
          </span>
        );
      case 'minting':
        return (
          <span className="flex items-center justify-center gap-2">
            <Spinner />
            Step 2/2: Minting Attestation...
          </span>
        );
      default:
        return 'Mint On-Chain Attestation';
    }
  })();

  return (
    <div className="space-y-2">
      <button
        onClick={handleMint}
        disabled={disabled || isPending || !account}
        className="w-full px-6 py-3 bg-gradient-primary text-white font-medium rounded-lg hover:opacity-90 focus:ring-4 focus:ring-accent-indigo/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-glow"
      >
        {buttonLabel}
      </button>
      {isPending && (
        <p className="text-xs text-center text-[var(--text-tertiary)]">
          You will be asked to sign {mintStep === 'creating-proof' ? '2 transactions' : '1 more transaction'}.
        </p>
      )}
    </div>
  );
}
