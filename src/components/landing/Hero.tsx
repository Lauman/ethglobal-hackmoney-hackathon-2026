import Link from 'next/link';

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16">
      {/* Background orbs */}
      <div
        className="hero-orb w-[500px] h-[500px] top-1/4 left-1/4 -translate-x-1/2"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3), rgba(6,182,212,0.15), transparent 70%)' }}
      />
      <div
        className="hero-orb w-[400px] h-[400px] bottom-1/4 right-1/4 translate-x-1/2"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.2), rgba(99,102,241,0.1), transparent 70%)',
          animationDirection: 'reverse',
          animationDuration: '25s',
        }}
      />

      {/* Background video */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover opacity-30 scale-125 blur-sm"
          poster="/images/hero-bg.png"
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        {/* Hackathon badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent-indigo/30 mb-6">
          <span className="gradient-text text-sm font-medium">ETHGlobal HackMoney 2026</span>
        </div>

        <h1 className="font-display font-bold tracking-[-0.04em] mb-6 leading-[1.1]">
          <span className="block text-3xl sm:text-4xl lg:text-5xl text-[var(--text-primary)]/80">
            Your P2P Reputation.
          </span>
          <span
            className="block gradient-text text-6xl sm:text-7xl lg:text-[120px] leading-[1.05]"
            style={{ textShadow: '0 0 80px rgba(99,102,241,0.4), 0 0 160px rgba(6,182,212,0.2)' }}
          >
            On-Chain.
          </span>
          <span className="block text-3xl sm:text-4xl lg:text-5xl text-[var(--text-primary)]/80">
            Private. Permanent.
          </span>
        </h1>

        <p className="text-[var(--text-primary)]/70 text-lg sm:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
          Bring your Binance P2P trading reputation on-chain using zkTLS proofs.
          No personal data exposed. Verified in seconds.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link
            href="/app"
            className="px-10 py-5 rounded-full bg-gradient-primary text-white font-medium text-xl shadow-glow-lg hover:opacity-90 transition-all"
          >
            Get Your Score →
          </Link>
          <a
            href="#how-it-works"
            className="px-10 py-5 rounded-full border border-border-subtle text-[var(--text-secondary)] font-medium text-xl hover:border-accent-indigo hover:text-[var(--text-primary)] transition-all"
          >
            Learn How It Works
          </a>
        </div>

        {/* Powered by strip */}
        <div className="flex items-center justify-center gap-8 opacity-50">
          <span className="text-xs uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
            Powered by
          </span>
          <div className="flex items-center gap-6 text-[var(--text-tertiary)]">
            <span className="text-sm font-medium">Sui</span>
            <span className="text-[var(--border-subtle)]">|</span>
            <span className="text-sm font-medium">Reclaim Protocol</span>
            <span className="text-[var(--border-subtle)]">|</span>
            <span className="text-sm font-medium">Binance P2P</span>
          </div>
        </div>
      </div>
    </section>
  );
}
