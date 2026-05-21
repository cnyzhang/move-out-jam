let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function gainNode(ctx: AudioContext, volume: number, destination?: AudioNode): GainNode {
  const g = ctx.createGain();
  g.gain.value = volume;
  g.connect(destination ?? ctx.destination);
  return g;
}

export function playSelect(): void {
  try {
    const c = getCtx();
    const gain = gainNode(c, 0.09);
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 660;
    osc.connect(gain);
    gain.gain.setValueAtTime(0.09, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.08);
  } catch { /* audio not available */ }
}

export function playSlide(): void {
  try {
    const c = getCtx();
    const gain = gainNode(c, 0.06);
    const bufferSize = c.sampleRate * 0.22;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.Q.value = 1;
    noise.connect(filter);
    filter.connect(gain);
    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.22);
    noise.start(c.currentTime);
    noise.stop(c.currentTime + 0.25);
  } catch { /* audio not available */ }
}

export function playExit(): void {
  try {
    const c = getCtx();
    const gain = gainNode(c, 0.1);
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523, c.currentTime);       // C5
    osc.frequency.setValueAtTime(659, c.currentTime + 0.07); // E5
    osc.connect(gain);
    gain.gain.setValueAtTime(0.1, c.currentTime);
    gain.gain.setValueAtTime(0.08, c.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.2);
  } catch { /* audio not available */ }
}

export function playBlocked(): void {
  try {
    const c = getCtx();
    const gain = gainNode(c, 0.07);
    const osc = c.createOscillator();
    osc.type = "square";
    osc.frequency.value = 82;
    osc.connect(gain);
    gain.gain.setValueAtTime(0.07, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.16);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.16);
  } catch { /* audio not available */ }
}

export function playLevelComplete(): void {
  try {
    const c = getCtx();
    const gain = gainNode(c, 0.1);
    const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      osc.type = "sine";
      const t = c.currentTime + i * 0.1;
      osc.frequency.value = freq;
      const g = gainNode(c, 0.07, gain);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  } catch { /* audio not available */ }
}

export function playUndo(): void {
  try {
    const c = getCtx();
    const gain = gainNode(c, 0.06);
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(500, c.currentTime);
    osc.frequency.linearRampToValueAtTime(280, c.currentTime + 0.15);
    osc.connect(gain);
    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.16);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.16);
  } catch { /* audio not available */ }
}

export function playGateUnlock(): void {
  try {
    const c = getCtx();
    const gain = gainNode(c, 0.08);
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 880;
    osc.connect(gain);
    gain.gain.setValueAtTime(0.08, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.14);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.14);
  } catch { /* audio not available */ }
}
