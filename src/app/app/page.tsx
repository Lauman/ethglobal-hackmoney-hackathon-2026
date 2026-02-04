'use client';

import { useState, useCallback, useRef } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { WalletConnect } from '@/components/app/WalletConnect';
import { ProofForm } from '@/components/app/ProofForm';
import { ReputationDisplay } from '@/components/app/ReputationDisplay';
import { PrivacyConfirmation } from '@/components/app/PrivacyConfirmation';
import { SuccessDisplay } from '@/components/app/SuccessDisplay';
import { MintButton } from '@/components/app/MintButton';
import { DevMintButton } from '@/components/app/DevMintButton';
import { AuthVerification } from '@/components/app/AuthVerification';
import {
  createAuthProofRequest,
  parseAuthProofData,
  fetchReputationData,
  waitForProof,
  extractOnChainProofData,
} from '@/lib/reclaim';
import type { ReclaimProof } from '@/lib/reclaim';
import { generateNullifier, generateProofHash } from '@/lib/nullifier';
import { checkNullifierUsed } from '@/lib/sui';
import type { ReputationData, MintResult, AttestationData, FlowStep, ReclaimOnChainProofData } from '@/lib/types';

export default function Home() {
  const account = useCurrentAccount();
  const [step, setStep] = useState<FlowStep>('connect');
  const [advertiserNo, setAdvertiserNo] = useState('');
  const [fiat, setFiat] = useState('');
  const [authVerificationUrl, setAuthVerificationUrl] = useState<string>('');
  const [onChainProofData, setOnChainProofData] = useState<ReclaimOnChainProofData | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [reputationData, setReputationData] = useState<ReputationData | null>(null);
  const [nullifier, setNullifier] = useState<Uint8Array | null>(null);
  const [proofHash, setProofHash] = useState<Uint8Array | null>(null);
  const [mintResult, setMintResult] = useState<MintResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Auto-advance to form step when wallet connects
  const handleWalletConnect = useCallback(() => {
    if (step === 'connect') {
      setStep('form');
    }
  }, [step]);

  // Handle form submission — start auth proof
  const handleFormSubmit = useCallback(async (submittedAdvertiserNo: string, submittedFiat: string) => {
    if (!account?.address) {
      setError('Please connect your wallet first');
      return;
    }

    setAdvertiserNo(submittedAdvertiserNo);
    setFiat(submittedFiat);
    setError(null);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // Step 1: Create auth proof request (user logs into Binance)
      const { requestUrl, statusUrl } = await createAuthProofRequest();

      setAuthVerificationUrl(requestUrl);
      setStep('auth-verifying');
      setIsLoading(false);

      // Wait for auth proof
      const authProof: ReclaimProof = await waitForProof(statusUrl, controller.signal);

      // Parse auth data (userId, email, kycStatus)
      const authData = parseAuthProofData(authProof);

      if (!authData.userId) {
        throw new Error('Could not verify Binance account. Please try again.');
      }

      // Extract on-chain proof data for Reclaim verification on Sui
      const proofDataForChain = extractOnChainProofData(authProof);
      setOnChainProofData(proofDataForChain);

      // Step 2: Fetch P2P reputation data from Binance via our server
      setStep('fetching-reputation');

      const repResult = await fetchReputationData(
        submittedAdvertiserNo,
        submittedFiat || undefined,
      );

      let repData: ReputationData;

      if (repResult.found && repResult.data) {
        repData = repResult.data;
      } else {
        // Merchant not found in active ads — use defaults with auth-proven data
        repData = {
          userNo: submittedAdvertiserNo,
          completionRate: 0,
          positiveRate: 0,
          monthlyOrders: 0,
          merchantVerified: authData.kycStatus === '1',
          merchantTier: '',
          userGrade: 0,
          accountActive: true,
        };
      }

      setReputationData(repData);

      // Generate nullifier from auth-proven userId (not user-entered advertiserNo)
      const nullifierBytes = generateNullifier(authData.userId, account.address);
      setNullifier(nullifierBytes);

      // Generate proof hash from auth proof
      const proofHashBytes = generateProofHash(authProof);
      setProofHash(proofHashBytes);

      // Check if this nullifier is already used
      const isUsed = await checkNullifierUsed(nullifierBytes);
      if (isUsed) {
        throw new Error(
          'You have already minted an attestation with this wallet and Binance account. ' +
          'Use a different wallet if you want to create another attestation.'
        );
      }

      setStep('review');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.error('Verification failed:', err);
      setError(err instanceof Error ? err.message : 'Verification failed');
      setStep('form');
    } finally {
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  }, [account?.address]);

  // Dev bypass: skip Reclaim auth, go straight to reputation fetch
  const handleSkipAuth = useCallback(async (submittedAdvertiserNo: string, submittedFiat: string) => {
    if (!account?.address) {
      setError('Please connect your wallet first');
      return;
    }

    setAdvertiserNo(submittedAdvertiserNo);
    setFiat(submittedFiat);
    setError(null);
    setIsLoading(true);

    try {
      const mockUserId = 'dev-user-' + account.address.slice(0, 8);

      setOnChainProofData(null);
      setStep('fetching-reputation');

      const repResult = await fetchReputationData(
        submittedAdvertiserNo,
        submittedFiat || undefined,
      );

      let repData: ReputationData;
      if (repResult.found && repResult.data) {
        repData = repResult.data;
      } else {
        repData = {
          userNo: submittedAdvertiserNo,
          completionRate: 0,
          positiveRate: 0,
          monthlyOrders: 0,
          merchantVerified: false,
          merchantTier: '',
          userGrade: 0,
          accountActive: true,
        };
      }

      setReputationData(repData);

      const nullifierBytes = generateNullifier(mockUserId, account.address);
      setNullifier(nullifierBytes);

      const { keccak_256 } = await import('@noble/hashes/sha3.js');
      const encoder = new TextEncoder();
      setProofHash(keccak_256(encoder.encode('dev-bypass-' + Date.now())));

      setStep('review');
    } catch (err) {
      console.error('Dev bypass failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reputation');
      setStep('form');
    } finally {
      setIsLoading(false);
    }
  }, [account?.address]);

  // Handle going back to form
  const handleBack = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStep('form');
    setError(null);
  }, []);

  // Handle proceeding to mint
  const handleProceedToMint = useCallback(() => {
    setStep('mint');
  }, []);

  // Handle successful mint
  const handleMintSuccess = useCallback((result: MintResult) => {
    setMintResult(result);
    setStep('success');
  }, []);

  // Handle mint error
  const handleMintError = useCallback((errorMessage: string) => {
    setError(errorMessage);
  }, []);

  // Reset all state
  const handleReset = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStep('connect');
    setAdvertiserNo('');
    setFiat('');
    setAuthVerificationUrl('');
    setOnChainProofData(null);
    setReputationData(null);
    setNullifier(null);
    setProofHash(null);
    setMintResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  // Build attestation data for minting
  const attestationData: AttestationData | null = reputationData && nullifier && proofHash ? {
    nullifier,
    completionRate: reputationData.completionRate,
    positiveRate: reputationData.positiveRate,
    monthlyOrders: reputationData.monthlyOrders,
    merchantVerified: reputationData.merchantVerified,
    merchantTier: reputationData.merchantTier,
    userGrade: reputationData.userGrade,
    accountActive: reputationData.accountActive,
    proofHash,
  } : null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[var(--bg-primary)] dot-grid relative">
      <div className="w-full max-w-lg bg-[var(--bg-secondary)] border border-border-subtle rounded-2xl p-6 md:p-8 shadow-glow animate-fade-in-up">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">
            P2P Reputation Score
          </h1>
          <p className="text-[var(--text-secondary)]">
            {step === 'success'
              ? 'Your reputation is now on-chain!'
              : 'Prove your trading reputation. Private. Portable. Permanent.'}
          </p>
        </div>

        {/* Progress Indicator */}
        {step !== 'success' && (() => {
          const steps = ['connect', 'form', 'auth-verifying', 'fetching-reputation', 'review', 'mint'] as const;
          const labels = ['Wallet', 'ID', 'Auth', 'Fetch', 'Review', 'Mint'];
          const currentIndex = steps.indexOf(step as typeof steps[number]);
          return (
            <div role="progressbar" aria-label={`Step ${currentIndex + 1} of ${steps.length}: ${labels[currentIndex]}`} className="flex items-center justify-center gap-2 mb-8">
              {steps.map((s, i) => (
                <div key={s} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3 h-3 rounded-full transition-colors ${
                        step === s
                          ? 'bg-accent-indigo shadow-glow'
                          : currentIndex > i
                          ? 'bg-accent-cyan'
                          : 'bg-border-subtle'
                      }`}
                      {...(step === s ? { 'aria-current': 'step' as const } : {})}
                    />
                    <span className="hidden sm:block text-[10px] text-[var(--text-tertiary)] mt-1">{labels[i]}</span>
                  </div>
                  {i < steps.length - 1 && (
                    <div
                      className={`w-6 h-0.5 transition-colors ${
                        currentIndex > i
                          ? 'bg-accent-cyan'
                          : 'bg-border-subtle'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          );
        })()}

        {/* Error Display */}
        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg mb-6">
            <p className="text-sm">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-300 text-sm mt-1"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Step Content */}
        <div className="flex flex-col items-center">
          {/* Step 1: Connect Wallet */}
          {step === 'connect' && (
            <div className="text-center w-full">
              <p className="text-[var(--text-secondary)] mb-6">
                Bring your Binance trading reputation on-chain without revealing your identity. Privacy-first, portable, permanent.
              </p>

              <div className="grid grid-cols-3 gap-3 mb-8 text-center">
                <div className="p-3">
                  <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-accent-indigo/20 flex items-center justify-center text-accent-indigo text-sm font-bold">1</div>
                  <p className="text-xs text-[var(--text-tertiary)]">Connect Wallet</p>
                </div>
                <div className="p-3">
                  <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-accent-cyan/20 flex items-center justify-center text-accent-cyan text-sm font-bold">2</div>
                  <p className="text-xs text-[var(--text-tertiary)]">Verify Identity</p>
                </div>
                <div className="p-3">
                  <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-accent-purple/20 flex items-center justify-center text-accent-purple text-sm font-bold">3</div>
                  <p className="text-xs text-[var(--text-tertiary)]">Mint Attestation</p>
                </div>
              </div>

              <WalletConnect onConnect={handleWalletConnect} />
            </div>
          )}

          {/* Step 2: Enter Advertiser No + Fiat */}
          {step === 'form' && (
            <>
              <div className="mb-4 w-full flex justify-end">
                <WalletConnect />
              </div>
              <ProofForm
                onSubmit={handleFormSubmit}
                onSkipAuth={handleSkipAuth}
                isLoading={isLoading}
                disabled={!account}
              />
            </>
          )}

          {/* Step 3: Auth Verifying */}
          {step === 'auth-verifying' && authVerificationUrl && (
            <AuthVerification
              verificationUrl={authVerificationUrl}
              onCancel={handleBack}
            />
          )}

          {/* Step 4: Fetching Reputation */}
          {step === 'fetching-reputation' && (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-accent-indigo border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-[var(--text-secondary)]">
                Fetching your P2P reputation data from Binance...
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-2">
                Searching for Advertiser No: {advertiserNo.slice(0, 12)}...
                {fiat && ` (${fiat})`}
              </p>
            </div>
          )}

          {/* Step 5: Review Data */}
          {step === 'review' && reputationData && nullifier && (
            <div className="w-full space-y-6">
              <ReputationDisplay data={reputationData} />
              <PrivacyConfirmation
                nullifier={nullifier}
                onConfirm={handleProceedToMint}
                onBack={handleBack}
                isLoading={isLoading}
              />
            </div>
          )}

          {/* Step 6: Mint */}
          {step === 'mint' && reputationData && attestationData && !onChainProofData && (
            <div className="w-full space-y-6">
              <ReputationDisplay data={reputationData} />
              <DevMintButton
                attestationData={attestationData}
                onSuccess={handleMintSuccess}
                onError={handleMintError}
              />
              <button
                onClick={handleBack}
                className="w-full text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] text-sm transition-colors"
              >
                ← Go back
              </button>
            </div>
          )}
          {step === 'mint' && reputationData && attestationData && onChainProofData && (
            <div className="w-full space-y-6">
              <ReputationDisplay data={reputationData} />
              <MintButton
                attestationData={attestationData}
                proofData={onChainProofData}
                onSuccess={handleMintSuccess}
                onError={handleMintError}
              />
              <button
                onClick={handleBack}
                className="w-full text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] text-sm transition-colors"
              >
                ← Go back
              </button>
            </div>
          )}

          {/* Step 7: Success */}
          {step === 'success' && mintResult && reputationData && (
            <SuccessDisplay result={mintResult} reputationData={reputationData} onReset={handleReset} />
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-border-subtle text-center text-xs text-[var(--text-tertiary)]">
          <p>
            Built for ETHGlobal HackMoney 2026 • Powered by{' '}
            <a href="https://sui.io" className="text-accent-cyan hover:text-accent-indigo transition-colors" target="_blank" rel="noopener noreferrer">
              Sui
            </a>
            {' '}+{' '}
            <a href="https://reclaimprotocol.org" className="text-accent-cyan hover:text-accent-indigo transition-colors" target="_blank" rel="noopener noreferrer">
              Reclaim Protocol
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
