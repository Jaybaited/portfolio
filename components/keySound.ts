// A switch click, followed by the keycap bottoming out and the plate ringing briefly.
export function createKeySound() {
  const context = new AudioContext();
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.floor(rate * 0.115), rate);
  const samples = buffer.getChannelData(0);
  const ring = (t: number, hz: number, decay: number) =>
    Math.sin(2 * Math.PI * hz * t) * Math.exp(-t / decay);

  let noise = 0, body = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const white = Math.random() * 2 - 1;
    noise = 0.65 * noise + 0.35 * white;
    body = 0.89 * body + 0.11 * white;
    samples[i] = (0.19 * white + 0.04 * ring(t, 3950, 0.002)) * Math.exp(-t / 0.002);
    const impact = t - 0.007;
    if (impact > 0) {
      samples[i] += (0.41 * noise + 0.24 * body) * Math.exp(-impact / 0.007)
        + 0.105 * ring(impact, 270, 0.012)
        + 0.06 * ring(impact, 780, 0.008)
        + 0.05 * ring(impact, 2260, 0.004)
        + 0.009 * ring(impact, 1530, 0.022);
    }
    const rebound = t - 0.054;
    if (rebound > 0) {
      samples[i] += (0.25 * noise + 0.06 * white) * Math.exp(-rebound / 0.005)
        + 0.045 * ring(rebound, 560, 0.006) + 0.025 * ring(rebound, 2640, 0.007);
    }
  }

  return {
    play() {
      if (context.state === "suspended") void context.resume().catch(() => {});
      const hit = context.createBufferSource();
      hit.buffer = buffer;
      hit.playbackRate.value = 0.93 + Math.random() * 0.14;
      hit.connect(context.destination);
      hit.start();
    },
    close: () => context.close(),
  };
}
