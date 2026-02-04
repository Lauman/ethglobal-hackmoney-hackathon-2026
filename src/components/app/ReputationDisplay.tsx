'use client';

import type { ReputationData } from '@/lib/types';

interface ReputationDisplayProps {
  data: ReputationData;
}

export function ReputationDisplay({ data }: ReputationDisplayProps) {
  return (
    <div className="w-full max-w-md">
      <h3 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">
        Your P2P Reputation
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {/* Completion Rate */}
        <div className="bg-surface-card p-4 rounded-lg border border-border-subtle">
          <p className="text-sm text-[var(--text-secondary)]">Completion Rate</p>
          <p className="text-2xl font-bold text-accent-cyan">
            {data.completionRate}%
          </p>
        </div>

        {/* Positive Rate */}
        <div className="bg-surface-card p-4 rounded-lg border border-border-subtle">
          <p className="text-sm text-[var(--text-secondary)]">Positive Feedback</p>
          <p className="text-2xl font-bold text-accent-cyan">
            {data.positiveRate}%
          </p>
        </div>

        {/* Monthly Orders */}
        <div className="bg-surface-card p-4 rounded-lg border border-border-subtle">
          <p className="text-sm text-[var(--text-secondary)]">Monthly Orders</p>
          <p className="text-2xl font-bold text-accent-indigo">
            {data.monthlyOrders}
          </p>
        </div>

        {/* User Grade */}
        <div className="bg-surface-card p-4 rounded-lg border border-border-subtle">
          <p className="text-sm text-[var(--text-secondary)]">User Grade</p>
          <p className="text-2xl font-bold text-accent-indigo">
            Level {data.userGrade}
          </p>
        </div>

        {/* Merchant Status */}
        <div className="bg-surface-card p-4 rounded-lg border border-border-subtle">
          <p className="text-sm text-[var(--text-secondary)]">Merchant Status</p>
          <div className="flex items-center gap-2">
            {data.merchantVerified ? (
              <>
                <span className="text-accent-cyan">✓</span>
                <span className="font-medium text-accent-cyan">Verified</span>
              </>
            ) : (
              <>
                <span className="text-[var(--text-tertiary)]">○</span>
                <span className="font-medium text-[var(--text-secondary)]">Standard</span>
              </>
            )}
          </div>
        </div>

        {/* Merchant Tier */}
        <div className="bg-surface-card p-4 rounded-lg border border-border-subtle">
          <p className="text-sm text-[var(--text-secondary)]">Merchant Tier</p>
          <p className="font-medium text-[var(--text-primary)]">
            {data.merchantTier || 'N/A'}
          </p>
        </div>

        {/* Account Active */}
        <div className="col-span-2 bg-surface-card p-4 rounded-lg border border-border-subtle">
          <p className="text-sm text-[var(--text-secondary)]">Account Status</p>
          <div className="flex items-center gap-2">
            {data.accountActive ? (
              <>
                <span className="w-2 h-2 rounded-full bg-accent-emerald" />
                <span className="font-medium text-accent-emerald">Active</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="font-medium text-red-400">Inactive</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
