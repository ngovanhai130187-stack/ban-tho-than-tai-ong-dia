'use strict';
/** Bộ trộn âm thanh: 3 kênh âm lượng riêng, tắt tiếng chung, nhạc nền tổng hợp hoặc file của người dùng. */
App.audio = (() => {
  const { store, synth } = App;
  const volumes = { mo: 0.8, bell: 0.6, music: 0.5, ...store.get('volumes', {}) };
  const REVERB = { mo: 0.14, bell: 0.35, music: 0.5 };

  let ctx = null;
  let master = null;
  const buses = {};
  let muted = store.get('muted', false);
  let suspended = false;

  function ensure() {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 8;
      master.connect(limiter).connect(ctx.destination);

      const reverb = ctx.createConvolver();
      reverb.buffer = synth.roomImpulse(ctx);
      reverb.connect(master);

      for (const name of Object.keys(REVERB)) {
        const bus = ctx.createGain();
        bus.gain.value = volumes[name];
        const send = ctx.createGain();
        send.gain.value = REVERB[name];
        bus.connect(master);
        bus.connect(send).connect(reverb);
        buses[name] = bus;
      }
    }
    if (ctx.state === 'suspended' && !suspended) ctx.resume();
    return ctx;
  }

  const play = (voice, bus, ...args) => {
    ensure();
    synth[voice](ctx, buses[bus], ctx.currentTime + 0.005, ...args);
  };

  // ---- Nhạc nền tổng hợp. Kiểu 'calm': ngũ cung Rê, hợp âm trôi chậm, điểm vài nốt gảy ----
  const CHORDS = [[73.42, 110, 146.83], [98, 146.83, 196], [82.41, 123.47, 164.81], [110, 146.83, 220]];
  const SCALE = [293.66, 329.63, 392, 440, 493.88, 587.33];
  let style = store.get('musicStyle', App.clip ? 'clip' : 'chant'); // 'clip': đoạn nhạc đóng kèm, 'chant': tụng niệm không lời, 'calm': tĩnh lặng
  if (style === 'clip' && !App.clip) style = 'chant';
  const ambient = { timer: null, gain: null, nextPad: 0, nextPluck: 0, nextBowl: 0, step: 0 };

  function ambientTick() {
    const horizon = ctx.currentTime + 1.5;
    if (style === 'chant') {
      while (ambient.nextPad < horizon) {
        ambient.nextPad += App.chant.schedule(ctx, ambient.gain, ambient.nextPad, ambient.step++);
      }
      return;
    }
    while (ambient.nextPad < horizon) {
      synth.pad(ctx, ambient.gain, ambient.nextPad, CHORDS[ambient.step++ % CHORDS.length], 16);
      ambient.nextPad += 10;
    }
    while (ambient.nextPluck < horizon) {
      synth.pluck(ctx, ambient.gain, ambient.nextPluck, SCALE[Math.floor(Math.random() * SCALE.length)]);
      ambient.nextPluck += 1.6 + Math.random() * 4.2;
    }
    while (ambient.nextBowl < horizon) {
      synth.bowl(ctx, ambient.gain, ambient.nextBowl, 146.83);
      ambient.nextBowl += 26 + Math.random() * 14;
    }
  }

  /** Phát lặp liền mạch đoạn nhạc đóng kèm (dữ liệu base64 trong clip-data.js). */
  let clipBuffer = null;
  async function playClip(gain) {
    if (!clipBuffer) {
      const bytes = Uint8Array.from(atob(App.clip), (c) => c.charCodeAt(0));
      clipBuffer = await ctx.decodeAudioData(bytes.buffer);
    }
    if (ambient.gain !== gain || !ambient.timer) return; // đã tắt hoặc đổi nhạc trong lúc giải mã
    ambient.source = new AudioBufferSourceNode(ctx, { buffer: clipBuffer, loop: true });
    ambient.source.connect(gain);
    ambient.source.start();
  }

  function startAmbient() {
    if (ambient.timer) return;
    ensure();
    ambient.gain = ctx.createGain();
    ambient.gain.gain.setValueAtTime(0, ctx.currentTime);
    ambient.gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
    ambient.gain.connect(buses.music);
    ambient.step = 0;
    ambient.nextPad = ctx.currentTime + 0.05;
    ambient.nextPluck = ctx.currentTime + 4;
    ambient.nextBowl = ctx.currentTime + 1;
    if (style === 'clip') {
      ambient.timer = -1;
      playClip(ambient.gain).catch((error) => {
        console.warn('Không giải mã được đoạn nhạc:', error);
        stopAmbient();
      });
      return;
    }
    ambientTick();
    ambient.timer = setInterval(ambientTick, 500);
  }

  function stopAmbient() {
    if (!ambient.timer) return;
    clearInterval(ambient.timer);
    ambient.timer = null;
    const old = ambient.gain;
    old.gain.cancelScheduledValues(ctx.currentTime);
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
    const source = ambient.source;
    ambient.source = null;
    setTimeout(() => {
      source?.stop();
      old.disconnect();
    }, 4000);
  }

  // ---- File nhạc của người dùng ----
  // Phát bằng thẻ <audio> thuần: nguồn file:// đi qua Web Audio sẽ bị trình duyệt làm câm.
  const player = new Audio();
  let tracks = store.get('tracks', []);
  let trackIndex = 0;
  let musicOn = false;
  let onChange = () => {};

  const applyPlayerVolume = () => {
    player.volume = volumes.music;
    player.muted = muted;
  };

  function loadTrack(index) {
    trackIndex = (index + tracks.length) % tracks.length;
    player.src = tracks[trackIndex].url;
    applyPlayerVolume();
    player.play().catch(() => {}); // lỗi file được xử lý ở sự kiện 'error'
  }

  function saveTracks(list) {
    tracks = list;
    store.set('tracks', tracks);
  }

  player.addEventListener('ended', () => {
    if (musicOn && tracks.length) {
      loadTrack(trackIndex + 1);
      onChange();
    }
  });
  player.addEventListener('error', () => {
    if (!tracks.length || !player.getAttribute('src')) return;
    App.toast(`Không mở được “${tracks[trackIndex].name}”, đã bỏ khỏi danh sách`);
    saveTracks(tracks.filter((_, i) => i !== trackIndex));
    if (musicOn) startMusic();
    onChange();
  });

  function stopPlayer() {
    player.pause();
    player.removeAttribute('src');
    player.load();
  }

  function startMusic() {
    musicOn = true;
    if (tracks.length) {
      stopAmbient();
      loadTrack(trackIndex);
    } else {
      stopPlayer();
      startAmbient();
    }
    onChange();
  }

  function stopMusic() {
    musicOn = false;
    stopAmbient();
    stopPlayer();
    onChange();
  }

  return {
    mo: () => play('woodblock', 'mo'),
    smallBell: () => play('smallBell', 'bell'),
    bowl: () => play('bowl', 'bell'),
    ignite: () => play('ignite', 'bell'),
    crackle: () => play('crackle', 'bell'),

    volumes,
    setVolume(name, value) {
      volumes[name] = value;
      store.set('volumes', volumes);
      if (ctx) buses[name].gain.setTargetAtTime(value, ctx.currentTime, 0.03);
      if (name === 'music') applyPlayerVolume();
    },

    get muted() { return muted; },
    setMuted(value) {
      muted = value;
      store.set('muted', value);
      if (ctx) master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.03);
      applyPlayerVolume();
    },

    /** Tạm lặng toàn bộ khi ứng dụng điện thoại xuống nền, trở lại thì phát tiếp. */
    setSuspended(value) {
      suspended = value;
      if (ctx) value ? ctx.suspend() : ctx.resume();
      if (value) player.pause();
      else if (musicOn && tracks.length) player.play().catch(() => {});
    },

    startMusic,
    stopMusic,
    get musicOn() { return musicOn; },
    get style() { return style; },
    get clipPlaying() { return Boolean(ambient.source); },
    setStyle(value) {
      if (value === style) return;
      style = value;
      store.set('musicStyle', value);
      if (musicOn && !tracks.length) {
        stopAmbient();
        startAmbient();
      }
      onChange();
    },
    get track() { return tracks[trackIndex] || null; },
    get trackCount() { return tracks.length; },
    get player() { return player; },
    setTracks(list) {
      saveTracks(list);
      trackIndex = 0;
      if (musicOn) startMusic();
      else onChange();
    },
    nextTrack() {
      if (!tracks.length) return;
      if (musicOn) loadTrack(trackIndex + 1);
      else trackIndex = (trackIndex + 1) % tracks.length;
      onChange();
    },
    onMusicChange(callback) { onChange = callback; }
  };
})();
