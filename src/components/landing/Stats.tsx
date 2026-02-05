const stats = [
  { value: '< $0.001', label: 'Per Attestation' },
  { value: '~15s', label: 'To Verify' },
  { value: '100%', label: 'Identity Hidden' },
  { value: '24/7', label: 'Always Verifiable' },
];

export function Stats() {
  return (
    <section id="stats" className="relative py-24 sm:py-32 section-alt border-y border-border-subtle">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <div
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text mb-2"
                style={{ filter: 'drop-shadow(0 0 20px rgba(99,102,241,0.3))' }}
              >
                {stat.value}
              </div>
              <div className="text-sm uppercase tracking-[0.08em] text-[var(--text-secondary)] font-mono">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-[var(--text-primary)]/60 mt-12 text-lg italic">
          &ldquo;Your reputation, verified. Your identity, yours.&rdquo;
        </p>
      </div>
    </section>
  );
}
