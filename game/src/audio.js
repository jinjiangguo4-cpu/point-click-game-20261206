// All sound is synthesised with WebAudio: short oscillator and noise envelopes, no
// audio files and no network. Created lazily on the first user gesture, so a browser
// never complains about autoplay.
export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, when, dur, type, vol, slideTo) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + when);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + when + dur);
    gain.gain.setValueAtTime(0, ctx.currentTime + when);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur + 0.05);
  }

  function noise(when, dur, vol, low) {
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 2400;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(ctx.currentTime + when);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    click() {
      if (!ensure()) return;
      tone(660, 0, 0.07, 'triangle', 0.5);
    },
    pickup() {
      if (!ensure()) return;
      tone(523, 0, 0.12, 'sine', 0.6);
      tone(784, 0.09, 0.18, 'sine', 0.6);
    },
    unlockDrawer() {
      if (!ensure()) return;
      tone(220, 0, 0.08, 'square', 0.35);
      tone(330, 0.07, 0.1, 'square', 0.35);
      tone(494, 0.16, 0.16, 'sine', 0.5);
    },
    pour() {
      if (!ensure()) return;
      noise(0, 0.5, 0.25, 900);
    },
    strike() {
      if (!ensure()) return;
      noise(0, 0.16, 0.4, 5200);
      tone(180, 0.1, 0.35, 'sawtooth', 0.25, 90);
    },
    light() {
      if (!ensure()) return;
      noise(0, 0.8, 0.2, 1400);
      tone(392, 0.1, 0.3, 'sine', 0.5);
      tone(523, 0.22, 0.4, 'sine', 0.5);
      tone(659, 0.36, 0.6, 'sine', 0.5);
    },
    win() {
      if (!ensure()) return;
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((n, i) => tone(n, i * 0.16, 0.5, 'sine', 0.55));
    },
    thunder() {
      if (!ensure()) return;
      noise(0, 1.6, 0.3, 220);
    },
    wrong() {
      if (!ensure()) return;
      tone(196, 0, 0.14, 'triangle', 0.4, 147);
    },
  };
}
