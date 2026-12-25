// All sound is recorded audio supplied by Sound. Decoding locally also works from file://.
import { clips } from '../media/sound/clips.js';

const musicLevel = {
  cover: 0.45,
  story: 0.33,
  play: 0.37,
  pixel: 0.42,
  reward: 0.31,
  finale: 0.45,
  card: 0.32,
};
const effects = {
  tap: ['click', 0.62],
  select: ['bubble', 0.34],
  grab: ['click', 0.88],
  launch: ['launch', 0.55],
  pop: ['bubble', 0.59],
  perfect: ['sparkle', 0.77],
  miss: ['poof', 0.42],
  win: ['sparkle', 0.93],
  finale: ['sparkle', 1],
  open: ['bubble', 0.49],
  card: ['sparkle', 0.84],
};

function decode(ctx, data) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  return ctx.decodeAudioData(bytes.buffer);
}

export function createSound() {
  let ctx, master, music, suspendTimer;
  let muted = false,
    paused = false,
    scene = 'cover',
    lastEvent = 0;
  const samples = new Map();
  const voices = new Map();

  function sync() {
    if (!ctx) return;
    clearTimeout(suspendTimer);
    const quiet = muted || paused;
    master.gain.setTargetAtTime(quiet ? 0 : 1, ctx.currentTime, 0.012);
    if (quiet) {
      // Keep the music's place, but don't replay stale impacts after a pause.
      for (const voice of voices.values()) voice.stop(ctx.currentTime + 0.065);
      voices.clear();
      suspendTimer = setTimeout(() => ctx.suspend().catch(() => {}), 80);
    } else if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
  }

  function startMusic(buffer) {
    const track = ctx.createBufferSource();
    track.buffer = buffer;
    track.loop = true;
    track.connect(music);
    track.start();
  }

  function unlock() {
    if (ctx) {
      if (ctx.state !== 'running' && !paused && !muted) sync();
      return;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      ctx = new Audio({ latencyHint: 'interactive' });
    } catch {
      return;
    }
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    music = ctx.createGain();
    music.gain.value = musicLevel[scene] ?? 0.35;
    music.connect(master);
    sync();
    // Small clips are decoded first so the initial touch can be heard immediately.
    for (const [name, data] of Object.entries(clips)) {
      if (name !== 'loop')
        samples.set(
          name,
          decode(ctx, data).catch(() => null),
        );
    }
    if (clips.loop)
      decode(ctx, clips.loop)
        .then(startMusic)
        .catch(() => {});
  }

  function trigger(name, gain) {
    const sample = samples.get(name);
    if (!sample) return;
    const eventTime = performance.now();
    sample.then((buffer) => {
      if (!buffer || muted || paused || performance.now() - eventTime > 200) return;
      const sound = ctx.createBufferSource();
      const level = ctx.createGain();
      sound.buffer = buffer;
      level.gain.value = gain;
      sound.connect(level).connect(master);
      // A fast chain can retrigger the same effect. Fade out only the older copy.
      const prior = voices.get(name);
      if (prior) {
        prior.level.gain.setTargetAtTime(0, ctx.currentTime, 0.006);
        prior.stop(ctx.currentTime + 0.035);
      }
      sound.onended = () => {
        if (voices.get(name)?.node === sound) voices.delete(name);
        sound.disconnect();
        level.disconnect();
      };
      voices.set(name, { node: sound, level, stop: (t) => sound.stop(t) });
      sound.start();
    });
  }

  function play(name) {
    if (!ctx || muted || paused) return;
    const effect = effects[name];
    // The requested stretch take was silent. Leave the elastic drag itself quiet.
    if (!effect) return;
    if (name === 'tap' && performance.now() - lastEvent < 70) return;
    lastEvent = performance.now();
    trigger(...effect);
  }

  return {
    unlock,
    play,
    setScene(name) {
      scene = name;
      if (ctx) music.gain.setTargetAtTime(musicLevel[name] ?? 0.35, ctx.currentTime, 0.22);
    },
    setMuted(value) {
      muted = !!value;
      sync();
    },
    pause(value) {
      paused = !!value;
      sync();
    },
  };
}
