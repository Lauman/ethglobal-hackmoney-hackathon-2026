'use client';

import { QRVerificationStep } from './QRVerificationStep';

interface AuthVerificationProps {
  verificationUrl: string;
  onCancel: () => void;
}

export function AuthVerification({ verificationUrl, onCancel }: AuthVerificationProps) {
  return (
    <QRVerificationStep
      title="Verify Account Ownership"
      description={<>Scan the QR code and <strong>log into your Binance account</strong> to prove ownership</>}
      instructions={[
        'Scan the QR code or tap the link',
        'Log into your Binance account',
        'Verification completes automatically',
      ]}
      spinnerLabel="Waiting for Binance login..."
      accentColor="green"
      verificationUrl={verificationUrl}
      onCancel={onCancel}
      infoBox={
        <>
          <h4 className="text-sm font-semibold text-accent-cyan mb-2">Why is this needed?</h4>
          <p className="text-sm text-accent-cyan/80 mb-3">
            This step proves you actually own the Binance account, preventing anyone from claiming someone else&apos;s reputation.
          </p>
        </>
      }
    />
  );
}
