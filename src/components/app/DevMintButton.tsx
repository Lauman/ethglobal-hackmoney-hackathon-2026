'use client';

import { useState } from 'react';
import { useSignAndExecuteTransaction, useCurrentAccount, useSuiClient } from '@mysten/dapp-kit';
import { buildDevMintTx, getExplorerUrl } from '@/lib/sui';
import { Spinner } from './Spinner';
import type { AttestationData, MintResult } from '@/lib/types';

interface DevMintButtonProps {
  attestationData: AttestationData;
  onSuccess: (result: MintResult) => void;
  onError: (error: string) => void;
  disabled?: boolean;
}

export function DevMintButton({
  attestationData,
  onSuccess,
  onError,
  disabled,
}: DevMintButtonProps) {
  const account = useCurrentAccount();
  const suiClient = useSuiClient();
  const [isPending, setIsPending] = useState(false);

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

  const handleMint = async () => {
    if (!account) {
      onError('Please connect your wallet first');
      return;
    }

    setIsPending(true);
    try {
      const tx = buildDevMintTx(attestationData);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await signAndExecuteAsync({ transaction: tx as any });

      const mintedObjects = result.effects?.created || [];
      const attestation = mintedObjects.find((obj: { owner?: unknown }) => {
        return obj.owner && typeof obj.owner === 'object' && 'AddressOwner' in obj.owner;
      });

      const attestationId = (attestation as { reference?: { objectId?: string } })?.reference?.objectId || '';
      onSuccess({
        txDigest: result.digest,
        attestationId,
        explorerUrl: attestationId
          ? getExplorerUrl('object', attestationId)
          : getExplorerUrl('tx', result.digest),
      });
    } catch (error) {
      console.error('Dev mint failed:', error);
      const msg = error instanceof Error ? error.message : 'Unknown error';

      if (msg.includes('ENullifierAlreadyUsed')) {
        onError('Nullifier already used. Try refreshing to generate a new one.');
      } else if (msg.includes('Insufficient')) {
        onError('Insufficient SUI balance for gas. Please add SUI to your wallet.');
      } else if (msg.includes('Rejected') || msg.includes('rejected')) {
        onError('Transaction was rejected.');
      } else {
        onError(`Dev mint failed: ${msg}`);
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-4 py-3 rounded-lg text-sm text-center">
        Dev mode — attestation will be marked as <strong>DEV_TEST</strong>
      </div>
      <button
        onClick={handleMint}
        disabled={disabled || isPending || !account}
        className="w-full px-6 py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 focus:ring-4 focus:ring-amber-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? (
          <span className="flex items-center justify-center gap-2">
            <Spinner />
            Minting Dev Attestation...
          </span>
        ) : (
          'Mint Dev Attestation'
        )}
      </button>
      {isPending && (
        <p className="text-xs text-center text-[var(--text-tertiary)]">
          You will be asked to sign 1 transaction.
        </p>
      )}
    </div>
  );
}
