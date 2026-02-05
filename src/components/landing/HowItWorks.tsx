const steps = [
  {
    number: '01',
    title: 'Connect Wallet',
    description: 'Link your Sui wallet in one click. Supports Sui Wallet, Suiet, and Ethos.',
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="10" width="28" height="20" rx="3" />
        <path d="M4 16h28" />
        <circle cx="26" cy="22" r="2" />
        <path d="M10 10V8a4 4 0 014-4h8a4 4 0 014 4v2" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Verify Identity',
    description: 'Log into Binance through Reclaim Protocol. Your credentials never leave your device.',
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 4L6 10v8c0 9 12 16 12 16s12-7 12-16v-8L18 4z" />
        <polyline points="13,18 17,22 24,14" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Prove Reputation',
    description: 'zkTLS verifies your P2P trading history privately. 8 reputation metrics extracted.',
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="18" r="13" />
        <polyline points="13,18 17,22 24,14" />
        <path d="M18 5v2" />
        <path d="M18 29v2" />
        <path d="M5 18h2" />
        <path d="M29 18h2" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Mint Attestation',
    description: 'Your reputation is minted on Sui as a privacy-preserving on-chain object. Forever.',
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="18,3 24,14 36,14 27,22 30,33 18,27 6,33 9,22 0,14 12,14" />
      </svg>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 dot-grid opacity-20" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.08em] text-accent-cyan font-mono mb-3">
            How It Works
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Four Steps to Verified Reputation
          </h2>
          <p className="text-[var(--text-secondary)] max-w-xl mx-auto">
            From wallet connection to on-chain attestation in under 15 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
          {steps.map((step, i) => (
            <div key={step.number} className="relative flex flex-col items-center text-center">
              {/* Connector line (desktop only) */}
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-6 left-[calc(50%+28px)] w-[calc(100%-56px)] h-px border-t border-dashed border-accent-indigo/40" />
              )}

              {/* Step icon */}
              <div className="mb-3">
                {step.icon}
              </div>

              {/* Step number */}
              <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center mb-3 relative z-10">
                <span className="text-white font-display font-bold text-lg">{step.number}</span>
              </div>

              <h3 className="font-display font-semibold mb-2 text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-[240px]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
