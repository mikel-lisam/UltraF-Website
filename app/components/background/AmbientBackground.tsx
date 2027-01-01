/**
 * Fixed, non-interactive background layers: aurora blobs, blueprint grid and noise.
 * Pure CSS (see styles/animations.css); animations collapse to static under reduced motion.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <div className="aurora">
        <div className="aurora__blob aurora__blob--a" />
        <div className="aurora__blob aurora__blob--b" />
        <div className="aurora__blob aurora__blob--c" />
      </div>
      <div className="grid-bg" />
      <div className="noise-overlay" />
    </div>
  );
}
