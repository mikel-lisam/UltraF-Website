/**
 * Fixed, non-interactive background: aurora glow, an animated circuit layer, a scan beam,
 * drifting particles and a noise film. Pure CSS/SVG (see styles/animations.css); every
 * animation collapses to a still frame under prefers-reduced-motion.
 */

// Circuit traces in a 1600x900 viewBox, stretched to the viewport with preserveAspectRatio="none".
const TRACES = [
  "M0 140 H260 L320 200 H520 L560 160 H780",
  "M1600 120 H1300 L1250 170 H1040 L1000 130 H820",
  "M0 520 H180 L240 460 H460 V330 H640",
  "M1600 640 H1400 L1330 580 H1160 V420 H980",
  "M120 900 V760 L200 680 H380 L440 620 V540",
  "M1480 900 V800 L1420 740 H1240 L1180 800 V880",
  "M640 0 V120 L700 180 H900 L960 120 V0",
];
const PULSES = [TRACES[0], TRACES[2], TRACES[3], TRACES[5], TRACES[1]];
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${-((i * 2.3) % 18)}s`,
  duration: `${14 + ((i * 5) % 12)}s`,
  drift: `${((i % 5) - 2) * 18}px`,
}));

export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <div className="aurora">
        <div className="aurora__blob aurora__blob--a" />
        <div className="aurora__blob aurora__blob--b" />
        <div className="aurora__blob aurora__blob--c" />
      </div>

      <svg className="circuit" viewBox="0 0 1600 900" preserveAspectRatio="none">
        {TRACES.map((d) => (
          <path key={d} d={d} className="circuit__trace" vectorEffect="non-scaling-stroke" />
        ))}
        {PULSES.map((d, i) => (
          <path
            key={`${d}-${i}`}
            d={d}
            pathLength={1000}
            vectorEffect="non-scaling-stroke"
            className={i % 3 === 0 ? "circuit__pulse" : i % 3 === 1 ? "circuit__pulse circuit__pulse--b" : "circuit__pulse circuit__pulse--c"}
          />
        ))}
      </svg>

      <div className="scan-beam" />

      <div className="particles">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="particles__dot"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              ["--drift" as string]: p.drift,
            }}
          />
        ))}
      </div>

      <div className="noise-overlay" />
    </div>
  );
}
