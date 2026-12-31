'use strict';
/** Hiệu ứng Canvas trên bàn thờ: khói hương, hơi nóng, bụi sáng, tia lấp lánh, quầng nến. */
App.effects = (() => {
  const W = 420;
  const H = 340;
  const FRAME_MS = 1000 / 40; // đủ mượt cho chuyển động chậm mà vẫn nhẹ máy
  const canvas = App.$('#fx');
  const g = canvas.getContext('2d');
  const scale = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  canvas.width = W * scale;
  canvas.height = H * scale;

  const random = (min, max) => min + Math.random() * (max - min);

  /** Đốm mềm vẽ sẵn, nhanh hơn nhiều so với tạo gradient cho từng hạt. */
  function sprite(color, stops) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const s = c.getContext('2d');
    const gradient = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, alpha] of stops) gradient.addColorStop(at, `rgba(${color},${alpha})`);
    s.fillStyle = gradient;
    s.fillRect(0, 0, 64, 64);
    return c;
  }
  const smokeSprite = sprite('232,226,218', [[0, 0.9], [0.35, 0.45], [1, 0]]);
  const goldSprite = sprite('255,214,110', [[0, 1], [0.25, 0.6], [1, 0]]);
  const glowSprite = sprite('255,168,62', [[0, 0.8], [0.4, 0.28], [1, 0]]);
  const emberSprite = sprite('255,86,24', [[0, 1], [0.3, 0.7], [1, 0]]);

  const smoke = [];
  const sparks = [];
  const dust = Array.from({ length: 30 }, () => ({
    x: random(40, 380), y: random(90, 330), r: random(1.2, 3.2),
    vx: random(-3, 3), vy: random(-5, -1.5), phase: random(0, 6.28)
  }));
  const steamers = new Set(['cups']);
  const { layers, points } = App.layout;
  const above = (name, dx = 0.5, dy = 0.08) => {
    const [x, y, w, h] = layers[`le-${name}`];
    return [x + w * dx, y + h * dy];
  };
  const STEAM = { cups: points.cups, tea: [above('tea', 0.04, 0.3), above('tea')], bao: [above('bao', 0.35), above('bao', 0.6)], xoi: [above('xoi')] };

  let emberTips = [];
  let running = true;
  let last = 0;
  let now = 0;
  let smokeDebt = 0;
  let steamDebt = 0;

  /** Trường gió chung: các hạt gần nhau trôi cùng hướng nên khói thành dải lụa, không rời rạc. */
  function wind(x, y, t) {
    const rise = Math.max(0, (175 - y) / 100);
    return (Math.sin(y * 0.034 + t * 0.85) * 10 + Math.sin(y * 0.071 - t * 1.25 + x * 0.045) * 8) * Math.min(1.7, 0.12 + rise * 1.6);
  }

  function emitSmoke(dt) {
    smokeDebt += dt * 26;
    while (smokeDebt >= 1) {
      smokeDebt--;
      for (const tip of emberTips) {
        smoke.push({ x: tip.x + random(-0.4, 0.4), y: tip.y - 1, age: random(0, 0.04), life: random(4.4, 6.2), vy: random(-29, -26), size: 2, grow: random(2.6, 3.8), alpha: 0.3 });
      }
    }
  }

  function emitSteam(dt) {
    steamDebt += dt * 5;
    while (steamDebt >= 1) {
      steamDebt--;
      for (const key of steamers) {
        for (const [x, y] of STEAM[key]) {
          smoke.push({ x: x + random(-3, 3), y, age: 0, life: random(1.4, 2.4), vy: random(-13, -9), size: 3, grow: 3.4, alpha: 0.13, steam: true });
        }
      }
    }
  }

  function drawSprite(image, x, y, r, alpha) {
    g.globalAlpha = Math.max(0, Math.min(1, alpha));
    g.drawImage(image, x - r, y - r, r * 2, r * 2);
  }

  function updateList(list, dt, step) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.age += dt;
      if (p.age >= p.life) {
        list[i] = list[list.length - 1];
        list.pop();
      } else {
        step(p, p.age / p.life);
      }
    }
  }

  function frame(time) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (time - last < FRAME_MS - 2) return;
    const dt = Math.min(0.06, (time - last) / 1000);
    last = time;
    now += dt;

    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);

    g.globalCompositeOperation = 'lighter';
    points.candles.forEach(([x, y], i) => {
      const flicker = 0.5 + 0.09 * Math.sin(now * 9 + i * 2) + 0.06 * Math.sin(now * 23 + i);
      drawSprite(glowSprite, x, y - 8, 62 + flicker * 12, flicker * 0.75);
    });

    if (emberTips.length) emitSmoke(dt);
    emitSteam(dt);

    g.globalCompositeOperation = 'source-over';
    updateList(smoke, dt, (p, k) => {
      p.y += p.vy * dt * (1 - k * 0.3);
      p.x += (p.steam ? Math.sin(now * 1.6 + p.y * 0.13) * 5 : wind(p.x, p.y, now)) * dt;
      const fade = Math.min(1, k * 9) * Math.pow(1 - k, 1.4);
      drawSprite(smokeSprite, p.x, p.y, p.size + p.grow * p.age, p.alpha * fade);
    });

    g.globalCompositeOperation = 'lighter';
    for (const tip of emberTips) {
      const pulse = 0.75 + 0.25 * Math.sin(now * 3.4 + tip.x);
      drawSprite(emberSprite, tip.x, tip.y, 6 + pulse * 2.5, pulse);
      drawSprite(goldSprite, tip.x, tip.y, 2.4, 0.95);
    }
    for (const d of dust) {
      d.x += (d.vx + Math.sin(now * 0.5 + d.phase) * 4) * dt;
      d.y += d.vy * dt;
      if (d.y < 84) { d.y = 334; d.x = random(40, 380); }
      const edge = Math.min(1, (d.y - 84) / 30, (336 - d.y) / 20);
      drawSprite(goldSprite, d.x, d.y, d.r, (0.35 + 0.35 * Math.sin(now * 1.3 + d.phase)) * edge);
    }
    updateList(sparks, dt, (p, k) => {
      p.vy += 26 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      drawSprite(goldSprite, p.x, p.y, p.size * (1 - k * 0.6), 1 - k);
    });
    g.globalAlpha = 1;
  }

  function burst(x, y, count = 46) {
    for (let i = 0; i < count; i++) {
      const angle = random(0, Math.PI * 2);
      const speed = random(12, 72);
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 26, age: 0, life: random(0.8, 1.9), size: random(2, 5.500) });
    }
  }

  requestAnimationFrame(frame);

  return {
    burst,
    setEmbers(tips) { emberTips = tips; },
    /** Các món đang bốc hơi (món không có hơi thì bỏ qua). */
    setSteam(keys) {
      steamers.clear();
      for (const key of ['cups', ...keys]) if (STEAM[key]) steamers.add(key);
    },
    get smokeCount() { return smoke.length; },
    /** Ngừng vẽ khi cửa sổ ẩn để không tốn CPU. */
    setRunning(value) {
      if (value === running) return;
      running = value;
      document.body.classList.toggle('paused', !value);
      if (value) {
        last = performance.now();
        requestAnimationFrame(frame);
      }
    }
  };
})();
