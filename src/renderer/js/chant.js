'use strict';
/**
 * "Tụng niệm không lời": bản nhạc soạn riêng cho ứng dụng theo lối tụng kinh,
 * gồm giọng ngân trầm đều từng tiếng, sáo trúc đáp lại và chuông mở đầu mỗi vòng.
 */
App.chant = (() => {
  const { synth } = App;
  const BEAT = 0.92;
  const NOTES = { A2: 110, B2: 123.47, D3: 146.83, E3: 164.81, G3: 196, A3: 220, D4: 293.66, E4: 329.63, G4: 392, A4: 440, B4: 493.88, D5: 587.33, E5: 659.26 };

  // Mỗi câu 16 phách: [giọng ngân, sáo, âm nền]. Nốt viết "Tên:số phách", "-" là lặng.
  const PHRASES = [
    ['D3:1 D3:1 D3:1 E3:1 D3:2 D3:1 D3:1 E3:1 G3:1 E3:2 D3:3 -:1', '-:16', ['D3', 'A2']],
    ['D3:1 D3:1 E3:1 G3:1 A3:2 G3:1 E3:1 G3:1 E3:1 D3:2 D3:3 -:1', '-:8 A4:3 G4:1 E4:3 -:1', ['D3', 'A2']],
    ['G3:1 G3:1 A3:1 G3:1 E3:2 G3:1 G3:1 E3:1 D3:1 E3:2 E3:3 -:1', 'B4:3 A4:1 G4:2 A4:5 -:5', ['G3', 'D3']],
    ['E3:1 E3:1 G3:1 E3:1 D3:2 B2:1 D3:1 E3:1 D3:1 B2:2 A2:3 -:1', '-:6 E4:2 G4:1 A4:4 -:3', ['E3', 'B2']],
    ['A2:1 A2:1 D3:1 D3:1 E3:2 D3:1 D3:1 E3:1 G3:1 A3:2 G3:3 -:1', 'D5:3 B4:1 A4:4 G4:1 A4:4 -:3', ['A3', 'E3']],
    ['A3:1 A3:1 G3:1 A3:1 G3:2 E3:1 G3:1 E3:1 D3:1 E3:2 D3:3 -:1', '-:4 E5:2 D5:2 B4:1 A4:5 -:2', ['D3', 'A2']],
    ['D3:1 E3:1 G3:1 E3:1 D3:2 E3:1 D3:1 B2:1 D3:1 D3:2 D3:3 -:1', 'G4:2 E4:1 D4:6 -:7', ['G3', 'D3']],
    ['D3:4 E3:2 D3:9 -:1', '-:6 E4:1 G4:1 E4:1 D4:5 -:2', ['D3', 'A2']]
  ];

  const parse = (line) => line.split(' ').map((item) => {
    const [note, beats] = item.split(':');
    return { freq: NOTES[note], beats: Number(beats) };
  });
  const SCORE = PHRASES.map(([voice, flute, drone]) => ({ voice: parse(voice), flute: parse(flute), drone: drone.map((n) => NOTES[n] / 2) }));

  function line(ctx, dest, t, notes, instrument) {
    let at = t;
    for (const { freq, beats } of notes) {
      const length = beats * BEAT;
      if (freq) synth[instrument](ctx, dest, at, freq, length);
      at += length;
    }
  }

  /** Lên lịch câu thứ index tại thời điểm t, trả về độ dài câu (giây). */
  function schedule(ctx, dest, t, index) {
    const { voice, flute, drone } = SCORE[index % SCORE.length];
    const length = 16 * BEAT;
    if (index % SCORE.length === 0) synth.bowl(ctx, dest, t, 146.83);
    synth.pad(ctx, dest, t, drone, length + 4);
    line(ctx, dest, t, voice, 'hum');
    line(ctx, dest, t, flute, 'flute');
    return length;
  }

  return { schedule, SCORE };
})();
