// Shared animation helpers for Bartlett recap templates.
// Every template is driven by frame number only (30 fps), so renders are repeatable.
window.A = {
  clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  // progress 0..1 of frame f inside [start, start+dur]
  p(f, start, dur) { return this.clamp((f - start) / dur); },
  lerp: (a, b, t) => a + (b - a) * t,
  ease: {
    linear: t => t,
    outCubic: t => 1 - Math.pow(1 - t, 3),
    inCubic: t => t * t * t,
    inOutCubic: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outQuint: t => 1 - Math.pow(1 - t, 5),
    outBack: (t, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    inBack: (t, s = 1.7) => (s + 1) * t * t * t - s * t * t,
  },
  // tween helper: value at frame f
  tw(f, start, dur, from, to, easeName = 'outCubic') {
    const t = this.ease[easeName](this.p(f, start, dur));
    return this.lerp(from, to, t);
  },
  // seeded random for deterministic textures
  rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  },
};
