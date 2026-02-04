'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import { ReactNode, useState } from 'react';

// Import dApp Kit styles
import '@mysten/dapp-kit/dist/index.css';

const NETWORK = (process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet') as 'testnet' | 'mainnet' | 'devnet';

const networks = {
  devnet: { url: getFullnodeUrl('devnet') },
  testnet: { url: getFullnodeUrl('testnet') },
  mainnet: { url: getFullnodeUrl('mainnet') },
};

const darkTheme = {
  blurs: {
    modalOverlay: 'blur(8px)',
  },
  backgroundColors: {
    primaryButton: '#6366F1',
    primaryButtonHover: '#4F46E5',
    outlineButtonHover: '#1C1C25',
    modalOverlay: 'rgba(0, 0, 0, 0.6)',
    modalPrimary: '#111118',
    modalSecondary: '#16161D',
    iconButton: 'transparent',
    iconButtonHover: '#1C1C25',
    dropdownMenu: '#16161D',
    dropdownMenuSeparator: '#1E1E2A',
    walletItemSelected: '#1C1C25',
    walletItemHover: '#1C1C2540',
  },
  borderColors: {
    outlineButton: '#1E1E2A',
  },
  colors: {
    primaryButton: '#FFFFFF',
    outlineButton: '#A0A0B5',
    iconButton: '#A0A0B5',
    body: '#F0F0F5',
    bodyMuted: '#6B6B82',
    bodyDanger: '#FF794B',
  },
  radii: {
    small: '6px',
    medium: '8px',
    large: '12px',
    xlarge: '16px',
  },
  shadows: {
    primaryButton: '0 0 30px rgba(99,102,241,0.15), 0 0 60px rgba(6,182,212,0.08)',
    walletItemSelected: '0px 2px 6px rgba(0, 0, 0, 0.2)',
  },
  fontWeights: {
    normal: '400',
    medium: '500',
    bold: '600',
  },
  fontSizes: {
    small: '14px',
    medium: '16px',
    large: '18px',
    xlarge: '20px',
  },
  typography: {
    fontFamily: 'var(--font-inter), system-ui, sans-serif',
    fontStyle: 'normal',
    lineHeight: '1.3',
    letterSpacing: '1',
  },
};

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
        retry: 1,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networks} defaultNetwork={NETWORK}>
        <WalletProvider
          autoConnect={true}
          preferredWallets={['Sui Wallet', 'Suiet', 'Ethos Wallet']}
          theme={darkTheme}
        >
          {children}
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}
