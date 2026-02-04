import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });

export const metadata: Metadata = {
  title: 'P2P Reputation Score | Privacy-Preserving On-Chain Reputation',
  description: 'Prove your Binance P2P trading reputation on-chain without revealing your identity. Privacy-first, portable, permanent.',
  openGraph: {
    title: 'P2P Reputation Score',
    description: 'Your reputation, on-chain. Private. Portable. Permanent.',
    type: 'website',
    images: [{ url: '/images/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'P2P Reputation Score',
    description: 'Bring your Binance P2P trading reputation on-chain. Zero-knowledge. Privacy-first.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans`}>
        {children}
      </body>
    </html>
  );
}
