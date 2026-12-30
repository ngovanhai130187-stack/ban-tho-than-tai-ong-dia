'use strict';
/**
 * Các "nhạc cụ" tổng hợp bằng Web Audio. Mỗi hàm nhận (ctx, đích, thời điểm)
 * nên dùng được với cả AudioContext lẫn OfflineAudioContext (để kiểm thử).
 */
App.synth = (() => {
  const noiseCache = new WeakMap();

  function noiseBuffer(ctx) {
    if (!noiseCache.has(ctx)) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noiseCache.set(ctx, buffer);
    }
    return noiseCache.get(ctx);
  }

  function envelope(ctx, dest, t, peak, attack, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(dest);
    return g;
  }

  function tone(ctx, dest, t, { freq, endFreq, type = 'sine', peak, attack = 0.002, decay }) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.05);
    osc.connect(envelope(ctx, dest, t, peak, attack, decay));
    osc.start(t);
    osc.stop(t + attack + decay + 0.05);
  }

  function noise(ctx, dest, t, { filter = 'bandpass', freq, q = 1, peak, attack = 0.001, decay }) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    const biquad = ctx.createBiquadFilter();
    biquad.type = filter;
    biquad.frequency.value = freq;
    biquad.Q.value = q;
    src.connect(biquad).connect(envelope(ctx, dest, t, peak, attack, decay));
    src.start(t, Math.random() * 1.5);
    src.stop(t + attack + decay + 0.05);
  }

  /** Mõ gỗ: khoang rỗng cộng hưởng trầm + tiếng chạm gỗ rất ngắn. */
  function woodblock(ctx, dest, t) {
    const f = 285 * (1 + (Math.random() - 0.5) * 0.025);
    tone(ctx, dest, t, { freq: f * 1.35, endFreq: f, peak: 0.75, decay: 0.24 });
    tone(ctx, dest, t, { freq: f * 1.98, endFreq: f * 1.86, peak: 0.26, decay: 0.12 });
    tone(ctx, dest, t, { freq: f * 3.3, peak: 0.1, decay: 0.05 });
    tone(ctx, dest, t, { freq: f * 0.5, peak: 0.24, attack: 0.004, decay: 0.2 });
    noise(ctx, dest, t, { freq: 1500, q: 1.4, peak: 0.3, decay: 0.022 });
  }

  /** Các bội âm không điều hòa, mỗi cặp lệch nhẹ để tạo độ ngân "vờn" của đồng. */
  function metal(ctx, dest, t, base, partials, attack) {
    for (const [ratio, peak, decay, beat] of partials) {
      for (const side of [-1, 1]) {
        tone(ctx, dest, t, { freq: base * ratio + side * beat, peak: peak / 2, attack, decay });
      }
    }
  }

  /** Chuông nhỏ: "keng..." */
  function smallBell(ctx, dest, t) {
    metal(ctx, dest, t, 1046, [
      [1, 0.34, 4.2, 0.7], [2.01, 0.16, 2.6, 1.1], [2.74, 0.12, 1.7, 1.6],
      [4.1, 0.05, 0.9, 2], [5.42, 0.035, 0.5, 3]
    ], 0.003);
    noise(ctx, dest, t, { freq: 5200, q: 0.8, peak: 0.05, decay: 0.03 });
  }

  /** Chuông xoay / đại hồng chung: trầm, ngân dài. */
  function bowl(ctx, dest, t, base = 196) {
    metal(ctx, dest, t, base, [
      [1, 0.42, 9, 0.35], [2.76, 0.15, 6, 0.6], [5.2, 0.05, 3, 0.9], [8.2, 0.016, 1.4, 1.4]
    ], 0.018);
  }

  /** Quẹt diêm rồi lửa bén lách tách vào đầu hương. */
  function ignite(ctx, dest, t) {
    noise(ctx, dest, t, { filter: 'highpass', freq: 2600, q: 0.5, peak: 0.16, attack: 0.05, decay: 0.3 });
    noise(ctx, dest, t + 0.18, { filter: 'lowpass', freq: 650, q: 0.5, peak: 0.3, attack: 0.16, decay: 0.9 });
    for (let i = 0; i < 16; i++) crackle(ctx, dest, t + 0.25 + Math.random() * 1.2);
  }

  function crackle(ctx, dest, t) {
    noise(ctx, dest, t, {
      freq: 1400 + Math.random() * 3600, q: 3,
      peak: 0.06 + Math.random() * 0.16, decay: 0.006 + Math.random() * 0.018
    });
  }

  /** Một lớp nền ấm, vào và ra rất chậm. */
  function pad(ctx, dest, t, freqs, duration) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, t);
    filter.frequency.linearRampToValueAtTime(780, t + duration / 2);
    filter.frequency.linearRampToValueAtTime(320, t + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11, t + duration * 0.35);
    g.gain.setValueAtTime(0.11, t + duration * 0.6);
    g.gain.linearRampToValueAtTime(0, t + duration);
    filter.connect(g).connect(dest);
    for (const f of freqs) {
      for (const detune of [-5, 5]) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = f;
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + duration + 0.05);
      }
    }
  }

  /** Tiếng gảy dịu, gợi đàn tranh. */
  function pluck(ctx, dest, t, freq) {
    tone(ctx, dest, t, { freq, type: 'triangle', peak: 0.1, attack: 0.012, decay: 2.8 });
    tone(ctx, dest, t, { freq: freq * 2.003, peak: 0.03, attack: 0.008, decay: 1.3 });
  }

  /** Bao âm cho nốt ngân: vào mềm, giữ đều, buông nhẹ. */
  function sustained(ctx, dest, t, peak, attack, length) {
    const g = ctx.createGain();
    const release = Math.min(0.35, length * 0.4);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.linearRampToValueAtTime(peak * 0.75, t + Math.max(attack + 0.01, length - release));
    g.gain.linearRampToValueAtTime(0, t + length + 0.12);
    g.connect(dest);
    return g;
  }

  function vibrato(ctx, params, t, length, rate, cents) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = rate;
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(cents, t + Math.min(1, length));
    lfo.connect(depth);
    for (const param of params) depth.connect(param);
    lfo.start(t);
    lfo.stop(t + length + 0.2);
  }

  /** Giọng ngân "ưm" trầm: ba giọng lệch nhẹ qua các dải cộng hưởng của khoang miệng. */
  function hum(ctx, dest, t, freq, length) {
    const out = sustained(ctx, dest, t, 0.2, 0.12, length);
    const detunes = [];
    const source = ctx.createGain();
    for (const [center, q, level] of [[310, 1.2, 1], [620, 3, 0.45], [2300, 5, 0.05]]) {
      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.value = center;
      formant.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = level;
      source.connect(formant).connect(g).connect(out);
    }
    for (const cents of [-9, 0, 8]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.975, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.13);
      osc.detune.value = cents;
      osc.connect(source);
      osc.start(t);
      osc.stop(t + length + 0.2);
      detunes.push(osc.detune);
    }
    vibrato(ctx, detunes, t, length, 4.4, 9);
  }

  /** Sáo trúc: gần như âm đơn, chút hơi gió, rung chậm dần vào. */
  function flute(ctx, dest, t, freq, length) {
    const out = sustained(ctx, dest, t, 0.075, 0.16, length);
    const detunes = [];
    for (const [ratio, level] of [[1, 1], [2, 0.22], [3, 0.07]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.value = level;
      osc.frequency.value = freq * ratio;
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + length + 0.2);
      detunes.push(osc.detune);
    }
    vibrato(ctx, detunes, t, length, 5, 16);
    noise(ctx, dest, t, { freq: freq * 2, q: 2, peak: 0.012, attack: 0.08, decay: Math.max(0.2, length * 0.8) });
  }

  /** Đáp ứng xung của một gian phòng ấm. */
  function roomImpulse(ctx, seconds = 2.8) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      let low = 0;
      for (let i = 0; i < length; i++) {
        low += ((Math.random() * 2 - 1) - low) * 0.35;
        data[i] = low * Math.pow(1 - i / length, 3);
      }
    }
    return buffer;
  }

  return { woodblock, smallBell, bowl, ignite, crackle, pad, pluck, hum, flute, roomImpulse };
})();
