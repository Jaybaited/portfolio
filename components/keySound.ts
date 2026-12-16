export function createKeySound() {
  const context = new AudioContext();
  const rate = context.sampleRate;
  const sounds = Array.from({ length: 4 }, () => {
    const buffer = context.createBuffer(1, Math.ceil(rate * 0.09), rate);
    const samples = buffer.getChannelData(0);

    // Excite each contact with a brief impulse and a little switch noise.
    function contact(startMs: number, hz: number, decayMs: number, level: number) {
      const offset = Math.round(startMs * rate / 1000);
      const angle = 2 * Math.PI * hz / rate;
      const damping = Math.exp(-angle / 4);
      const feedback = 2 * damping * Math.cos(angle);
      let previous = 0, current = 0;
      for (let i = offset; i < samples.length; i++) {
        const noise = i === offset ? 1 : (Math.random() - 0.5) * 0.5;
        const next = noise + feedback * current - damping * damping * previous;
        samples[i] += level * (next - previous) * Math.exp(-1000 * (i - offset) / (rate * decayMs));
        previous = current;
        current = next;
      }
    }

    // Tactile snap, cushioned bottom-out, then a lighter return.
    const bottom = 5 + Math.random() * 2;
    const release = 42 + Math.random() * 12;
    contact(0, 3350, 2, 0.105);
    contact(1.4, 1750, 2, -0.09);
    contact(bottom, 1080, 4, 0.115);
    contact(bottom + 0.3, 385, 11, 0.13);
    contact(release, 2450, 2, 0.055);
    contact(release + 2, 780, 5, 0.06);

    const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    for (let i = 0; i < samples.length; i++) samples[i] *= 0.35 / peak;
    return buffer;
  });

  return {
    play() {
      if (context.state === "suspended") void context.resume().catch(() => {});
      const hit = context.createBufferSource();
      hit.buffer = sounds[Math.floor(Math.random() * sounds.length)];
      hit.playbackRate.value = 0.96 + Math.random() * 0.08;
      hit.connect(context.destination);
      hit.start();
    },
    close: () => context.close(),
  };
}
