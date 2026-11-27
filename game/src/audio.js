// Synthesised sound, no audio files: a WebAudio engine hum that follows the
// throttle, a chime for rings, a thump for deliveries and a crunch for crashes.
// Everything is built from oscillators, so the game ships no sound assets.

export function createAudio() {
  const api = {
    enabled: false,
    context: null,
    engine: null,
    engineGain: null,
    start() {
      if (api.context) return;
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        api.context = new Context();
        api.engineGain = api.context.createGain();
        api.engineGain.gain.value = 0.0;
        api.engineGain.connect(api.context.destination);
        api.engine = api.context.createOscillator();
        api.engine.type = 'sawtooth';
        api.engine.frequency.value = 55;
        const filter = api.context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        api.engine.connect(filter);
        filter.connect(api.engineGain);
        api.engine.start();
        api.enabled = true;
      } catch (error) {
        api.enabled = false;
      }
    },
    setThrottle(throttle, speed) {
      if (!api.enabled) return;
      const now = api.context.currentTime;
      api.engine.frequency.setTargetAtTime(48 + throttle * 70 + speed * 0.08, now, 0.1);
      api.engineGain.gain.setTargetAtTime(0.02 + throttle * 0.05, now, 0.15);
    },
    blip(frequency, duration, type, volume) {
      if (!api.enabled) return;
      const now = api.context.currentTime;
      const osc = api.context.createOscillator();
      const gain = api.context.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(volume || 0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(api.context.destination);
      osc.start(now);
      osc.stop(now + duration);
    },
    ring() {
      api.blip(880, 0.35, 'sine', 0.16);
      setTimeout(() => api.blip(1320, 0.3, 'sine', 0.12), 90);
    },
    drop() {
      api.blip(180, 0.25, 'triangle', 0.2);
    },
    crash() {
      api.blip(90, 0.7, 'sawtooth', 0.22);
      api.blip(55, 0.9, 'square', 0.14);
    },
    land() {
      api.blip(523, 0.2, 'sine', 0.14);
      setTimeout(() => api.blip(659, 0.2, 'sine', 0.14), 140);
      setTimeout(() => api.blip(784, 0.4, 'sine', 0.14), 280);
    },
  };
  return api;
}
