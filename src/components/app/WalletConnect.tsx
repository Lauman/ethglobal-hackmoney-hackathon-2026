'use client';

import { useEffect } from 'react';
import { ConnectButton, useCurrentAccount } from '@mysten/dapp-kit';

interface WalletConnectProps {
  onConnect?: (address: string) => void;
}

export function WalletConnect({ onConnect }: WalletConnectProps) {
  const account = useCurrentAccount();

  useEffect(() => {
    if (account?.address && onConnect) {
      onConnect(account.address);
    }
  }, [account?.address, onConnect]);

  return (
    <div className="flex flex-col items-center gap-4">
      <ConnectButton />

      {account && (
        <p className="text-sm text-[var(--text-secondary)]">
          Connected: {account.address.slice(0, 6)}...{account.address.slice(-4)}
        </p>
      )}
    </div>
  );
}
