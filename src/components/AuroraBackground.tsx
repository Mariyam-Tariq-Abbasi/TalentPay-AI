export function AuroraBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden="true">
      {/* Subtle obsidian dot/grid */}
      <div className="absolute inset-0 obsidian-grid opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_78%)]" />

      {/* Electric indigo aurora glow */}
      <div
        className="animate-aurora-a absolute -top-[18%] -left-[8%] h-[52vw] w-[52vw] max-h-[680px] max-w-[680px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(99,102,241,0.20) 0%, rgba(99,102,241,0.06) 45%, transparent 72%)',
        }}
      />

      {/* Violet aurora glow */}
      <div
        className="animate-aurora-b absolute -bottom-[20%] -right-[6%] h-[48vw] w-[48vw] max-h-[620px] max-w-[620px] rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139,92,246,0.18) 0%, rgba(79,70,229,0.05) 50%, transparent 74%)',
        }}
      />

      {/* Faint center vignette top highlight */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 h-[320px] w-[720px] max-w-full blur-[90px] opacity-35"
        style={{
          background: 'radial-gradient(ellipse at top, rgba(99,102,241,0.22), transparent 70%)',
        }}
      />
    </div>
  );
}
