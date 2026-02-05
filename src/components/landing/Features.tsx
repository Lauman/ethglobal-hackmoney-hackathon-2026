const features = [
  {
    title: 'Zero-Knowledge Privacy',
    description: 'Your Binance identity stays hidden. Only your reputation metrics are proven on-chain through zkTLS proofs.',
    accent: '#06B6D4',
    hoverBorder: 'hover:border-accent-cyan',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 4L6 12v12c0 11 18 20 18 20s18-9 18-20V12L24 4z" />
        <line x1="18" y1="22" x2="30" y2="22" />
        <circle cx="21" cy="22" r="2" />
        <circle cx="27" cy="22" r="2" />
        <path d="M16 28c2 3 5 4 8 4s6-1 8-4" />
      </svg>
    ),
  },
  {
    title: 'Portable Across DeFi',
    description: 'Use your on-chain reputation score across any DeFi protocol. One proof, unlimited integrations.',
    accent: '#10B981',
    hoverBorder: 'hover:border-[#10B981]',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="12" r="4" />
        <circle cx="12" cy="32" r="4" />
        <circle cx="36" cy="32" r="4" />
        <line x1="22" y1="16" x2="14" y2="28" />
        <line x1="26" y1="16" x2="34" y2="28" />
        <line x1="16" y1="32" x2="32" y2="32" />
        <circle cx="24" cy="40" r="2" />
        <line x1="24" y1="38" x2="24" y2="36" />
        <line x1="12" y1="36" x2="24" y2="38" />
        <line x1="36" y1="36" x2="24" y2="38" />
      </svg>
    ),
  },
  {
    title: 'Permanent on Sui',
    description: 'Minted as an on-chain object on Sui blockchain. Always verifiable, never expires. Sub-second finality.',
    accent: '#8B5CF6',
    hoverBorder: 'hover:border-accent-purple',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="24,4 44,18 44,34 24,44 4,34 4,18" />
        <polygon points="24,12 36,20 36,30 24,36 12,30 12,20" />
        <line x1="24" y1="4" x2="24" y2="12" />
        <line x1="44" y1="18" x2="36" y2="20" />
        <line x1="44" y1="34" x2="36" y2="30" />
        <line x1="24" y1="44" x2="24" y2="36" />
        <line x1="4" y1="34" x2="12" y2="30" />
        <line x1="4" y1="18" x2="12" y2="20" />
      </svg>
    ),
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32 section-alt">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.08em] text-accent-indigo font-mono mb-3">
            Features
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Built for Privacy-First Trading
          </h2>
          <p className="text-[var(--text-secondary)] max-w-xl mx-auto">
            Three pillars that protect your identity while proving your reputation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`group p-6 rounded-2xl bg-surface-card border border-border-subtle ${feature.hoverBorder} ${feature.hoverShadow} transition-all duration-300 hover:-translate-y-0.5`}
            >
              <div className="flex justify-center mb-5">
                {feature.icon}
              </div>
              <h3 className="font-display text-lg font-semibold mb-3 text-[var(--text-primary)] text-center">
                {feature.title}
              </h3>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed text-center">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
