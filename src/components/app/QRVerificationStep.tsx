'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRVerificationStepProps {
  title: string;
  description: React.ReactNode;
  instructions: string[];
  spinnerLabel: string;
  accentColor: 'blue' | 'green';
  verificationUrl: string;
  onCancel: () => void;
  infoBox?: React.ReactNode;
}

const colorMap = {
  blue: {
    spinner: 'border-accent-indigo',
    bg: 'bg-accent-indigo/10',
    border: 'border-accent-indigo/20',
    heading: 'text-accent-indigo',
    text: 'text-accent-indigo/80',
  },
  green: {
    spinner: 'border-accent-cyan',
    bg: 'bg-accent-cyan/10',
    border: 'border-accent-cyan/20',
    heading: 'text-accent-cyan',
    text: 'text-accent-cyan/80',
  },
};

export function QRVerificationStep({
  title,
  description,
  instructions,
  spinnerLabel,
  accentColor,
  verificationUrl,
  onCancel,
  infoBox,
}: QRVerificationStepProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const colors = colorMap[accentColor];

  useEffect(() => {
    QRCode.toDataURL(verificationUrl, {
      width: 256,
      margin: 2,
      color: {
        dark: '#F0F0F5',
        light: '#16161D',
      },
    }).then(setQrCodeDataUrl);
  }, [verificationUrl]);

  return (
    <div className="w-full max-w-md text-center">
      <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
        {title}
      </h3>
      <p className="text-[var(--text-secondary)] mb-6">
        {description}
      </p>

      <div className="bg-surface-card p-6 rounded-lg border border-border-subtle mb-6">
        {qrCodeDataUrl ? (
          <img
            src={qrCodeDataUrl}
            alt={`${title} QR Code`}
            className="mx-auto mb-4 rounded"
          />
        ) : (
          <div className="w-64 h-64 mx-auto mb-4 bg-surface-secondary animate-pulse rounded" />
        )}

        <div className="text-sm text-[var(--text-tertiary)] mb-4">
          Or open this link on your phone:
        </div>

        <a
          href={verificationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-cyan hover:text-accent-indigo text-sm font-medium break-all transition-colors"
        >
          {verificationUrl.length > 60
            ? `${verificationUrl.slice(0, 30)}...${verificationUrl.slice(-20)}`
            : verificationUrl
          }
        </a>
      </div>

      <div className="flex items-center justify-center gap-2 text-[var(--text-secondary)] mb-6">
        <div className={`animate-spin w-5 h-5 border-2 ${colors.spinner} border-t-transparent rounded-full`} />
        <span className="text-sm">{spinnerLabel}</span>
      </div>

      <div className={`${colors.bg} border ${colors.border} rounded-lg p-4 mb-6 text-left`}>
        {infoBox}
        <h4 className={`text-sm font-semibold ${colors.heading} mb-2`}>Steps:</h4>
        <ol className={`text-sm ${colors.text} space-y-1 list-decimal list-inside`}>
          {instructions.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      <button
        onClick={onCancel}
        className="text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] text-sm transition-colors"
      >
        &larr; Cancel and go back
      </button>
    </div>
  );
}
