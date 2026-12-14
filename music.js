(() => {
  'use strict';

  // Silent Night, in C major. Each measure has six eighth notes.
  const score = [
    ['C', [79,3,81,1,79,2]], ['C', [76,6]],
    ['C', [79,3,81,1,79,2]], ['C', [76,6]],
    ['G', [86,4,86,2]],      ['G', [83,6]],
    ['C', [84,4,84,2]],      ['C', [79,6]],
    ['F', [81,4,81,2]],      ['F', [84,3,83,1,81,2]],
    ['C', [79,3,81,1,79,2]], ['C', [76,6]],
    ['F', [81,4,81,2]],      ['F', [84,3,83,1,81,2]],
    ['C', [79,3,81,1,79,2]], ['C', [76,6]],
    ['G', [86,4,86,2]],      ['G', [89,3,86,1,83,2]],
    ['C', [84,6]],           ['A', [88,6]],
    ['C', [84,2,79,2,76,2]], ['G', [79,3,77,1,74,2]],
    ['C', [72,6]],           ['C', []]
  ];
  const chords = {
    C: [48, 55, 60, 64, 67, 72], G: [43, 55, 59, 62, 65, 71],
    F: [41, 53, 57, 60, 65, 69], A: [45, 52, 57, 60, 64, 69]
  };
  let ctx, volume, timer, next, tick = 0, variation = 0, enabled = false;
  const audible = () => enabled && !document.hidden && ctx?.state === 'running';

  function setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    volume = ctx.createGain();
    volume.gain.value = 0;
    volume.connect(ctx.destination);
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.236;
    const decay = ctx.createGain();
    decay.gain.value = 0.19;
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 2000;
    volume.connect(delay).connect(soften).connect(decay);
    decay.connect(ctx.destination);
    decay.connect(delay);
    ctx.addEventListener('statechange', sync);
    document.addEventListener('visibilitychange', sync);
  }

  // A rounded attack and three partials with separate decay times.
  function pluck(midi, when, strength, tail, bass = false) {
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const partials = bass ? [[1,1,1],[2,0.24,0.62]]
                          : [[1,1,1],[2.003,0.26,0.55],[4.014,0.08,0.26]];
    for (const [ratio, amplitude, length] of partials) {
      if (freq * ratio > 8000) continue;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.value = freq * ratio;
      const peak = when + (bass ? 0.042 : 0.01);
      const end = peak + length * tail;
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(strength * amplitude, peak);
      gain.gain.exponentialRampToValueAtTime(0.00001, end);
      osc.connect(gain).connect(volume);
      osc.start(when);
      osc.stop(end + 0.01);
    }
  }

  function schedule() {
    const now = ctx.currentTime;
    if (next < now) next = now + 0.02;
    while (next < now + 0.17) {
      const bar = Math.floor(tick / 6), beat = tick % 6;
      const [chord, melody] = score[bar];
      const step = (bar >= 20 ? 0.372 : 0.323) * (beat === 5 ? 1.06 : 1);
      let offset = 0;
      for (let i = 0; i < melody.length; i += 2) {
        if (offset === beat) {
          const note = melody[i], duration = melody[i+1];
          pluck(note, next, beat ? 0.095 : 0.12, 1.92 + duration * 0.29);
          if (variation && duration >= 4) pluck(note-12, next+0.024, 0.046, 3.1, true);
        }
        offset += melody[i+1];
      }
      const pattern = variation ? [0,1,2,4,3,1] : [0,-1,1,3,2,-1];
      const key = pattern[beat];
      if (key >= 0 && bar < 23) {
        pluck(chords[chord][key], next+0.012, beat ? 0.041 : 0.077, beat ? 2.35 : 3.45, true);
      }
      if (bar % 8 === 7 && bar !== 23 && beat === 4) {
        pluck(chords[chord][5] + 12, next, 0.029, 2.4);
      }
      next += step;
      if (++tick >= score.length * 6) {
        tick = 0;
        variation ^= 1;
      }
    }
  }

  function sync() {
    const play = audible();
    volume.gain.setTargetAtTime(play ? 0.53 : 0, ctx.currentTime, play ? 0.04 : 0.025);
    if (play && timer == null) {
      next = ctx.currentTime + 0.06;
      schedule();
      timer = window.setInterval(schedule, 65);
    } else if (!play && timer != null) {
      clearInterval(timer);
      timer = null;
    }
  }

  async function setEnabled(value) {
    enabled = Boolean(value);
    if (!ctx && !enabled) return false;
    try {
      if (!ctx) setup();
      if (enabled && ctx.state !== 'running') await ctx.resume();
      if (ctx.state !== 'running') enabled = false;
      sync();
    } catch {
      enabled = false;
      if (volume) sync();
    }
    return enabled;
  }

  let lastChime = -1;
  function chime() {
    if (!audible() || ctx.currentTime - lastChime < 0.11) return;
    lastChime = ctx.currentTime;
    pluck(88, lastChime, 0.069, 1.7);
    pluck(91, lastChime + 0.08, 0.047, 2.05);
  }
  function bloom() {
    if (!audible()) return;
    const start = ctx.currentTime;
    [48,55,60,64,67,72,76,79,84,91].forEach((note, i) =>
      pluck(note, start + i*0.083 + i*i*0.006, 0.079 - i*0.003, 2.75, i<4));
  }

  window.SnowMusic = { setEnabled, chime, bloom };
})();
