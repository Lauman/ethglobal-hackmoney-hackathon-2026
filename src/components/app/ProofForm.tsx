'use client';

import { useState } from 'react';
import { Spinner } from './Spinner';

const FIAT_OPTIONS = [
  { value: 'ARS', label: 'ARS (Argentine Peso)' },
  { value: 'BRL', label: 'BRL (Brazilian Real)' },
  { value: 'USD', label: 'USD (US Dollar)' },
  { value: 'EUR', label: 'EUR (Euro)' },
  { value: 'COP', label: 'COP (Colombian Peso)' },
  { value: 'MXN', label: 'MXN (Mexican Peso)' },
  { value: 'VES', label: 'VES (Venezuelan Bolivar)' },
  { value: 'CLP', label: 'CLP (Chilean Peso)' },
  { value: 'PEN', label: 'PEN (Peruvian Sol)' },
];

interface ProofFormProps {
  onSubmit: (advertiserNo: string, fiat: string) => void;
  onSkipAuth?: (advertiserNo: string, fiat: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export function ProofForm({ onSubmit, onSkipAuth, isLoading, disabled }: ProofFormProps) {
  const [advertiserNo, setAdvertiserNo] = useState('');
  const [fiat, setFiat] = useState('ARS');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = advertiserNo.trim();
    if (!trimmed) {
      setError('Please enter your Binance P2P Advertiser No');
      return;
    }

    if (trimmed.length < 8) {
      setError('Advertiser No must be at least 8 characters');
      return;
    }

    onSubmit(trimmed, fiat);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md">
      <div className="flex flex-col gap-4">
        <label htmlFor="advertiserNo" className="text-sm font-medium text-[var(--text-secondary)]">
          Your Binance P2P Advertiser No
        </label>

        <input
          id="advertiserNo"
          type="text"
          value={advertiserNo}
          onChange={(e) => setAdvertiserNo(e.target.value)}
          placeholder="e.g., s8261fe8ef5e83432..."
          disabled={isLoading || disabled}
          className="px-4 py-3 border border-border-subtle rounded-lg bg-surface-card text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:ring-2 focus:ring-accent-indigo focus:border-transparent disabled:bg-surface-secondary disabled:cursor-not-allowed font-mono text-sm transition-colors"
        />

        <label htmlFor="fiat" className="text-sm font-medium text-[var(--text-secondary)]">
          Primary Trading Currency
        </label>

        <select
          id="fiat"
          value={fiat}
          onChange={(e) => setFiat(e.target.value)}
          disabled={isLoading || disabled}
          className="px-4 py-3 border border-border-subtle rounded-lg bg-surface-card text-[var(--text-primary)] focus:ring-2 focus:ring-accent-indigo focus:border-transparent disabled:bg-surface-secondary disabled:cursor-not-allowed text-sm transition-colors"
        >
          {FIAT_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        {error && (
          <p className="text-sm text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={isLoading || disabled}
          className="px-6 py-3 bg-gradient-primary text-white font-medium rounded-lg hover:opacity-90 focus:ring-4 focus:ring-accent-indigo/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-glow"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner />
              Starting Verification...
            </span>
          ) : (
            'Verify Reputation'
          )}
        </button>

        {onSkipAuth && process.env.NODE_ENV === 'development' && (
          <button
            type="button"
            onClick={() => {
              const trimmed = advertiserNo.trim();
              if (!trimmed || trimmed.length < 8) return;
              onSkipAuth(trimmed, fiat);
            }}
            disabled={isLoading || disabled}
            className="px-6 py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
          >
            Skip Auth (Dev)
          </button>
        )}

        <p className="text-xs text-[var(--text-tertiary)] text-center">
          Find your Advertiser No on your{' '}
          <a href="https://p2p.binance.com" target="_blank" rel="noopener noreferrer" className="text-accent-cyan hover:text-accent-indigo transition-colors">
            Binance P2P profile page
          </a>.
          <br />
          Your Binance identity stays private on-chain.
        </p>
      </div>
    </form>
  );
}
