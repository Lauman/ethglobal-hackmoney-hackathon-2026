'use client';

import { useState } from 'react';
import type { MintResult, ReputationData } from '@/lib/types';

interface SuccessDisplayProps {
  result: MintResult;
  reputationData: ReputationData;
  onReset?: () => void;
}

function ScoreRing({ value, size = 120, stroke = 6 }: { value: number; size?: number; stroke?: number }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(99,102,241,0.12)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="url(#scoreGradient)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
      />
      <defs>
        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function SuccessDisplay({ result, reputationData, onReset }: SuccessDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(result.explorerUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    const text = `I just verified my P2P trading reputation on-chain! 🔐

📊 ${reputationData.completionRate}% completion rate
⭐ ${reputationData.positiveRate}% positive feedback
📦 ${reputationData.monthlyOrders} orders this month
${reputationData.merchantVerified ? '✅ Verified Merchant' : ''}

View my attestation: ${result.explorerUrl}

#P2P #DeFi #Sui`;

    if (navigator.share) {
      navigator.share({
        title: 'My P2P Reputation Attestation',
        text,
        url: result.explorerUrl,
      });
    } else {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
        '_blank'
      );
    }
  };

  const truncatedId = (result.attestationId || result.txDigest);
  const shortId = truncatedId.length > 20
    ? `${truncatedId.slice(0, 10)}...${truncatedId.slice(-8)}`
    : truncatedId;

  const tierLabel = reputationData.merchantTier === 'MASS_MERCHANT'
    ? 'Mass Merchant'
    : reputationData.merchantTier === 'PRO_MERCHANT'
    ? 'Pro Merchant'
    : reputationData.merchantVerified
    ? 'Verified'
    : 'Standard';

  return (
    <div className="w-full max-w-md">
      {/* The Card */}
      <div className="attestation-card mb-6">
        <div className="attestation-card-inner p-6">
          <div className="shimmer-overlay" />

          {/* Card Header */}
          <div className="relative z-10 flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-xs font-mono uppercase tracking-[0.15em] text-[var(--text-secondary)]">
                P2P Rep Score
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-cyan/10 border border-accent-cyan/20">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse" />
              <span className="text-[10px] font-mono text-accent-cyan uppercase tracking-wider">On-Chain</span>
            </div>
          </div>

          {/* Score Ring + Main Stat */}
          <div className="relative z-10 flex flex-col items-center mb-6">
            <div className="relative">
              <ScoreRing value={reputationData.completionRate} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-[var(--text-primary)] font-mono">
                  {reputationData.completionRate}
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">
                  Completion
                </span>
              </div>
            </div>
          </div>

          {/* Metric Pills */}
          <div className="relative z-10 grid grid-cols-3 gap-2 mb-6">
            <div className="text-center p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <div className="text-lg font-bold font-mono text-accent-cyan">
                {reputationData.positiveRate}%
              </div>
              <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider mt-0.5">
                Positive
              </div>
            </div>
            <div className="text-center p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <div className="text-lg font-bold font-mono text-accent-indigo">
                {reputationData.monthlyOrders}
              </div>
              <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider mt-0.5">
                Orders
              </div>
            </div>
            <div className="text-center p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <div className="text-lg font-bold font-mono text-accent-purple">
                Lv {reputationData.userGrade}
              </div>
              <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider mt-0.5">
                Grade
              </div>
            </div>
          </div>

          {/* Merchant Badge */}
          <div className="relative z-10 flex items-center justify-between mb-6 px-1">
            <div className="flex items-center gap-2">
              {reputationData.merchantVerified ? (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-emerald/10 border border-accent-emerald/20">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  <span className="text-xs font-medium text-accent-emerald">{tierLabel}</span>
                </div>
              ) : (
                <span className="text-xs text-[var(--text-tertiary)]">{tierLabel}</span>
              )}
            </div>
            {reputationData.accountActive && (
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald" />
                <span className="text-[10px] text-[var(--text-tertiary)]">Active</span>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="relative z-10 h-px bg-gradient-to-r from-transparent via-border-hover to-transparent mb-4" />

          {/* Card Footer */}
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-[var(--text-tertiary)] mb-0.5">Verified on Sui</div>
              <a
                href={result.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-accent-cyan hover:text-accent-indigo transition-colors"
              >
                {shortId}
              </a>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-[var(--text-tertiary)] mb-0.5">Issued</div>
              <div className="text-xs font-mono text-[var(--text-secondary)]">
                {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 mb-4">
        <button
          onClick={handleCopyLink}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-border-subtle text-[var(--text-secondary)] font-medium rounded-xl hover:bg-surface-card-hover hover:border-border-hover transition-all"
        >
          {copied ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
              Copy Link
            </>
          )}
        </button>
        <button
          onClick={handleShare}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-primary text-white font-medium rounded-xl hover:opacity-90 transition-all shadow-glow"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Share
        </button>
      </div>

      {onReset && (
        <button
          onClick={onReset}
          className="w-full text-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] text-sm transition-colors"
        >
          Verify Another Account
        </button>
      )}
    </div>
  );
}
