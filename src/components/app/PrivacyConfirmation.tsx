'use client';

import { bytesToHex } from '@/lib/nullifier';

interface PrivacyConfirmationProps {
  nullifier: Uint8Array;
  onConfirm: () => void;
  onBack: () => void;
  isLoading: boolean;
}

export function PrivacyConfirmation({
  nullifier,
  onConfirm,
  onBack,
  isLoading,
}: PrivacyConfirmationProps) {
  const nullifierHex = bytesToHex(nullifier);
  const truncatedNullifier = `${nullifierHex.slice(0, 10)}...${nullifierHex.slice(-8)}`;

  return (
    <div className="w-full max-w-md">
      <div className="bg-accent-cyan/10 border border-accent-cyan/20 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-accent-cyan mb-3 flex items-center gap-2">
          <span>🔒</span>
          Privacy Protection Active
        </h3>

        <p className="text-sm text-accent-cyan/80 mb-4">
          Your Binance identity will NOT be stored on-chain. Only your reputation
          metrics and a privacy-preserving nullifier will be recorded.
        </p>

        <div className="bg-surface-card rounded p-3 border border-border-subtle">
          <p className="text-xs text-[var(--text-tertiary)] mb-1">Your Nullifier (Anonymous ID)</p>
          <code className="text-sm font-mono text-[var(--text-primary)] break-all">
            {truncatedNullifier}
          </code>
        </div>
      </div>

      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-6">
        <h4 className="text-sm font-semibold text-amber-400 mb-2">
          What will be stored on-chain:
        </h4>
        <ul className="text-sm text-amber-400/80 space-y-1">
          <li>✓ Your reputation metrics (completion rate, positive rate, etc.)</li>
          <li>✓ Anonymous nullifier (cannot be linked to your Binance account)</li>
          <li>✓ Proof verification hash</li>
        </ul>
      </div>

      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
        <h4 className="text-sm font-semibold text-red-400 mb-2">
          What will NOT be stored:
        </h4>
        <ul className="text-sm text-red-400/80 space-y-1">
          <li>✗ Your Binance nickname</li>
          <li>✗ Your Binance user ID</li>
          <li>✗ Any personally identifiable information</li>
        </ul>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={isLoading}
          className="flex-1 px-4 py-3 border border-border-subtle text-[var(--text-secondary)] font-medium rounded-lg hover:bg-surface-card-hover disabled:opacity-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={onConfirm}
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-gradient-primary text-white font-medium rounded-lg hover:opacity-90 disabled:opacity-40 transition-all shadow-glow"
        >
          {isLoading ? 'Minting...' : 'Mint Attestation'}
        </button>
      </div>
    </div>
  );
}
