import Link from 'next/link';
import Image from 'next/image';
import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Stats } from '@/components/landing/Stats';
import { Footer } from '@/components/landing/Footer';

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/images/logo-icon.png" alt="P2P Rep Score" width={32} height={32} />
              <span className="font-display font-semibold text-[var(--text-primary)] hidden sm:block">
                Rep Score
              </span>
            </Link>
            <span className="hidden md:inline-flex px-2.5 py-0.5 rounded-full border border-accent-indigo/30 text-xs gradient-text font-medium">
              HackMoney 2026
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm text-[var(--text-secondary)]">
            <a href="#features" className="hover:text-[var(--text-primary)] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[var(--text-primary)] transition-colors">How It Works</a>
            <a href="#stats" className="hover:text-[var(--text-primary)] transition-colors">Stats</a>
          </div>

          <Link
            href="/app"
            className="px-5 py-2 rounded-full bg-gradient-primary text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Launch App
          </Link>
        </div>
      </nav>

      <Hero />
      <Features />
      <HowItWorks />
      <Stats />

      {/* Final CTA */}
      <section className="relative py-24 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(99,102,241,0.05)] to-transparent" />
        <div className="absolute inset-0 dot-grid opacity-30" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Ready to bring your reputation{' '}
            <span className="gradient-text">on-chain</span>?
          </h2>
          <p className="text-[var(--text-secondary)] text-lg mb-10 max-w-xl mx-auto">
            Join the privacy-first reputation layer for P2P traders. Verify once, use everywhere.
          </p>
          <div className="flex flex-col items-center gap-3">
            <Link
              href="/app"
              className="px-10 py-5 rounded-full bg-gradient-primary text-white font-medium text-xl shadow-glow-lg hover:opacity-90 transition-all"
            >
              Get Your Score →
            </Link>
            <span className="text-sm text-[var(--text-tertiary)]">
              Testnet live — try it free
            </span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
