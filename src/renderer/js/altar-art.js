'use strict';
/** Toàn bộ tranh vẽ SVG: bàn thờ, hai ông, đồ lễ, mõ. Khung bàn thờ 420 x 340. */
App.art = (() => {
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const mirror = (content) => `${content}<g transform="matrix(-1 0 0 1 420 0)">${content}</g>`;

  const defs = `<defs>
    <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff0ae"/><stop offset=".45" stop-color="#f0bf4c"/><stop offset="1" stop-color="#a8691a"/></linearGradient>
    <linearGradient id="gGoldH"><stop offset="0" stop-color="#a8691a"/><stop offset=".5" stop-color="#ffe390"/><stop offset="1" stop-color="#a8691a"/></linearGradient>
    <linearGradient id="gRoof" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d8452c"/><stop offset="1" stop-color="#7c170f"/></linearGradient>
    <linearGradient id="gColumn"><stop offset="0" stop-color="#5a0f0a"/><stop offset=".4" stop-color="#cf3b26"/><stop offset="1" stop-color="#5a0f0a"/></linearGradient>
    <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6e2f17"/><stop offset="1" stop-color="#a65527"/></linearGradient>
    <linearGradient id="gWoodFront" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8a3a1b"/><stop offset="1" stop-color="#4a180d"/></linearGradient>
    <linearGradient id="gLacquer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b32217"/><stop offset="1" stop-color="#780f0b"/></linearGradient>
    <radialGradient id="gBack" cx=".5" cy=".5" r=".7">
      <stop offset="0" stop-color="#b9472a"/><stop offset=".55" stop-color="#7c1f16"/><stop offset="1" stop-color="#3c0c0a"/></radialGradient>
    <radialGradient id="gSkin" cx=".42" cy=".35" r=".75">
      <stop offset="0" stop-color="#ffe3c2"/><stop offset=".7" stop-color="#f7bf90"/><stop offset="1" stop-color="#dd9561"/></radialGradient>
    <linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2f9e7c"/><stop offset="1" stop-color="#12594a"/></linearGradient>
    <linearGradient id="gRobe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8482f"/><stop offset="1" stop-color="#94160f"/></linearGradient>
    <linearGradient id="gBeard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dcd2c4"/></linearGradient>
    <radialGradient id="gHalo"><stop offset="0" stop-color="#fff3b8" stop-opacity=".9"/><stop offset=".6" stop-color="#ffcf5a" stop-opacity=".35"/><stop offset="1" stop-color="#ffb638" stop-opacity="0"/></radialGradient>
    <linearGradient id="gFlame" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#ff7a1c"/><stop offset=".5" stop-color="#ffc53a"/><stop offset="1" stop-color="#fff6c9"/></linearGradient>
    <linearGradient id="gBronze"><stop offset="0" stop-color="#7a4513"/><stop offset=".35" stop-color="#ffd981"/><stop offset=".7" stop-color="#c98428"/><stop offset="1" stop-color="#6a390e"/></linearGradient>
    <linearGradient id="gPorcelain"><stop offset="0" stop-color="#cfd8df"/><stop offset=".35" stop-color="#ffffff"/><stop offset="1" stop-color="#b3c0cb"/></linearGradient>
    <linearGradient id="gCoffee" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e1206"/><stop offset=".4" stop-color="#8a4a1c"/><stop offset=".7" stop-color="#d9a066"/><stop offset="1" stop-color="#fff0d2"/></linearGradient>
    <pattern id="pCloud" width="36" height="24" patternUnits="userSpaceOnUse">
      <path d="M4 16c0-5 7-6 8-1 1-7 11-6 10 1 4-3 9 0 7 4M12 15c2 0 3 2 1 3" fill="none" stroke="#f3b64a" stroke-width=".8" opacity=".28"/></pattern>
  </defs>`;

  const roof = `<g>
    <path d="M4 44C18 62 40 64 62 56 92 46 110 36 122 25H298C310 36 328 46 358 56 380 64 402 62 416 44 416 68 398 80 372 80H48C22 80 4 68 4 44Z" fill="url(#gRoof)" stroke="#e9b448" stroke-width="1.4"/>
    ${range(21, (i) => {
      const top = 128 + i * 8.2, bottom = 46 + i * 16.4;
      return `<path d="M${top} 27Q${(top * 0.55 + bottom * 0.45).toFixed(1)} 52 ${bottom.toFixed(1)} 76" fill="none" stroke="#5b0f0a" stroke-width="1.5" opacity=".55"/>`;
    })}
    ${range(20, (i) => `<circle cx="${46 + i * 17.25}" cy="79" r="5" fill="url(#gGold)" stroke="#7a4513" stroke-width=".7"/><circle cx="${46 + i * 17.25}" cy="79" r="1.8" fill="#a5261a"/>`)}
    <rect x="116" y="20" width="188" height="7" rx="3.5" fill="url(#gGold)" stroke="#7a4513" stroke-width=".7"/>
    ${mirror(`
      <path d="M4 44C-1 32 8 25 15 30c5 4 0 11-5 8" fill="none" stroke="url(#gGold)" stroke-width="3" stroke-linecap="round"/>
      <g fill="none" stroke-linecap="round">
        <path d="M126 19c6-12 14-12 20-3s13 6 17-1 9-9 14-5" stroke="#8a4d12" stroke-width="6.5"/>
        <path d="M126 19c6-12 14-12 20-3s13 6 17-1 9-9 14-5" stroke="#ffd566" stroke-width="4.2"/>
        <path d="M126 19c6-12 14-12 20-3s13 6 17-1 9-9 14-5" stroke="#c8811f" stroke-width="3" stroke-dasharray="1 3.2"/>
        <path d="M137 8l-2-4M151 17l3-5M165 9l-1-5" stroke="#ffd566" stroke-width="1.6"/>
      </g>
      <path d="M174 6c5-4 12-2 14 2l-4 1 5 2c-3 4-10 4-14 1z" fill="#ffdb74" stroke="#8a4d12" stroke-width=".8"/>
      <path d="M176 5l-5-4M180 4l-2-4" stroke="#ffd566" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="181" cy="7" r="1.1" fill="#6b0f0a"/>`)}
    <path d="M210 0c5 5 9 8 6 14a7 7 0 0 1-12 0c-3-6 1-9 6-14Z" fill="#ff7a2a"/>
    <circle cx="210" cy="12" r="5" fill="#fff2b4" stroke="#e9a52f"/>
  </g>`;

  const couplet = (x, words) => `<g>
    <rect x="${x - 12.5}" y="104" width="25" height="134" rx="4" fill="url(#gLacquer)" stroke="url(#gGoldH)" stroke-width="1.8"/>
    <path d="M${x - 6} 104q6-9 12 0M${x - 6} 238q6 9 12 0" fill="url(#gGold)"/>
    ${words.map((w, i) => `<text x="${x}" y="${123 + i * 25}" class="couplet">${w}</text>`).join('')}</g>`;

  const column = `<g>
    <rect x="11" y="84" width="24" height="222" fill="url(#gColumn)"/>
    <path d="M12 270c30-14 22-30 10-40s-14-24 2-38 12-28-2-40 0-26 8-32" fill="none" stroke="#6b340c" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    <path d="M12 270c30-14 22-30 10-40s-14-24 2-38 12-28-2-40 0-26 8-32" fill="none" stroke="#f2bd48" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M12 270c30-14 22-30 10-40s-14-24 2-38 12-28-2-40 0-26 8-32" fill="none" stroke="#b06a17" stroke-width="4" stroke-dasharray="1.2 3.4"/>
    <path d="M22 122c-3-8 3-14 9-13l4 5-3 1 3 4c-3 5-9 6-13 3z" fill="#ffd566" stroke="#7a4513" stroke-width=".8"/>
    <path d="M25 110l-5-6M29 109l-1-6" stroke="#ffd566" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="29" cy="114" r="1.3" fill="#5a0f0a"/>
    <path d="M13 292c0-7 9-8 10-2 2-5 10-4 9 2" fill="none" stroke="#ffd566" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="7" y="84" width="32" height="9" rx="2" fill="url(#gGold)"/><rect x="9" y="93" width="28" height="4" fill="#7c170f"/>
    <rect x="6" y="298" width="34" height="10" rx="2" fill="url(#gGold)"/></g>`;

  const lantern = `<g class="lantern"><path d="M84 84v10" stroke="#e9b448"/>
    <ellipse cx="84" cy="104" rx="11" ry="9.5" fill="#e33a22"/><path d="M84 94.500v19M78 96q-5 8 0 16M90 96q5 8 0 16" stroke="#ffb347" stroke-width=".8" fill="none" opacity=".8"/>
    <rect x="79" y="93" width="10" height="3" rx="1" fill="url(#gGold)"/><rect x="79" y="112" width="10" height="3" rx="1" fill="url(#gGold)"/>
    <path d="M81 115v7M84 115v9M87 115v7" stroke="#f2bd48" stroke-width="1"/></g>`;

  const frame = `
    <rect width="420" height="340" fill="#2a0d0a"/>
    <rect x="34" y="78" width="352" height="180" fill="url(#gBack)"/>
    <rect x="34" y="78" width="352" height="180" fill="url(#pCloud)"/>
    <path d="M34 78h352v12H34z" fill="#3c0c0a" opacity=".6"/>
    ${mirror(lantern)}
    ${mirror(`<path d="M66 84c22 0 30 6 34 16 4-8 14-8 16-2 6-6 14-2 12 4 6-4 10-2 14-8V84Z" fill="url(#gGold)" opacity=".85"/>
      <path d="M74 88c14 0 22 4 26 8M112 96c3-4 9-3 12 0" fill="none" stroke="#7a3a10" stroke-width="1.1"/>`)}
    ${roof}
    ${mirror(column)}
    ${couplet(53, ['Thổ', 'Năng', 'Sinh', 'Bạch', 'Ngọc'])}
    ${couplet(367, ['Địa', 'Khả', 'Xuất', 'Hoàng', 'Kim'])}
    <g><rect x="146" y="82" width="128" height="25" rx="4" fill="url(#gLacquer)" stroke="url(#gGold)" stroke-width="2.4"/>
      <text x="210" y="100" class="plaque">Tụ Bảo Đường</text></g>`;

  const table = `
    <path d="M26 308 54 248H366L394 308Z" fill="url(#gWood)"/>
    <path d="M46 272H374M38 288H382" stroke="#4a180d" stroke-width=".7" opacity=".45"/>
    <ellipse cx="210" cy="280" rx="130" ry="20" fill="#ffb95e" opacity=".13"/>
    <rect x="8" y="306" width="404" height="34" fill="url(#gWoodFront)"/>
    <rect x="8" y="305" width="404" height="6" rx="2" fill="url(#gGold)"/>
    ${mirror(`<path d="M20 330c0-9 13-11 15-2 2-10 17-9 16 1 7-7 17-2 14 5M88 330c0-9 13-11 15-2 2-10 17-9 16 1 7-7 17-2 14 5" fill="none" stroke="#e9b448" stroke-width="1.700" stroke-linecap="round"/>`)}
    <path d="M150 311h120l-14 17q-46 14-92 0z" fill="url(#gLacquer)" stroke="url(#gGold)" stroke-width="1.6"/>
    <circle cx="210" cy="322" r="7.500" fill="url(#gGold)"/><rect x="207.500" y="319.500" width="5" height="5" fill="#8e1710"/>`;

  // ---- Khuôn mặt dùng chung ----
  const face = (y, open) => `
    <g class="eyes-open"><g class="blink" style="transform-origin:0 ${y}px">
      <ellipse cx="-10" cy="${y}" rx="2.9" ry="3.900" fill="#2b140c"/><ellipse cx="10" cy="${y}" rx="2.900" ry="3.900" fill="#2b140c"/>
      <circle cx="-9" cy="${y - 1.4}" r="1.1" fill="#fff"/><circle cx="11" cy="${y - 1.4}" r="1.1" fill="#fff"/></g></g>
    <path class="eyes-happy" d="M-15 ${y + 1.5}q5-7 10 0M5 ${y + 1.5}q5-7 10 0" fill="none" stroke="#2b140c" stroke-width="2.200" stroke-linecap="round"/>
    <ellipse cx="-17" cy="${y + 9}" rx="5.500" ry="3.600" fill="#ff7f62" opacity=".55"/><ellipse cx="17" cy="${y + 9}" rx="5.500" ry="3.600" fill="#ff7f62" opacity=".55"/>
    <ellipse cx="0" cy="${y + 6}" rx="4" ry="3" fill="#eba673"/>
    ${open}`;

  const mouths = (y) => `
    <path class="mouth-normal" d="M-9 ${y}q9 9 18 0-9 3-18 0Z" fill="#8c1d18" stroke="#6b150f" stroke-width=".8" stroke-linejoin="round"/>
    <g class="mouth-happy"><path d="M-11 ${y - 1}q11 2.500 22 0c0 17-22 17-22 0Z" fill="#8c1d18"/><path d="M-9 ${y}q9 1.800 18 0l-1 3.200q-8 1.300-16 0z" fill="#fff"/><path d="M-5 ${y + 9}q5-5 10 0-5 4-10 0" fill="#f2746a"/></g>`;

  const ongDia = `<g id="ongDia" class="figure" transform="translate(272 258)"><g class="breathe">
    <ellipse rx="56" ry="7" fill="#2a0a06" opacity=".5"/>
    <path d="M-53-5C-60-28-34-38 0-36 34-38 60-28 53-5 30 4-30 4-53-5Z" fill="#8a2a1c"/>
    <ellipse cx="-22" cy="-4" rx="12" ry="6" fill="url(#gSkin)"/><ellipse cx="22" cy="-4" rx="12" ry="6" fill="url(#gSkin)"/>
    <path d="M-49-20C-56-60-44-86-22-90H22C44-86 56-60 49-20 36-8-36-8-49-20Z" fill="#0e4439"/>
    <ellipse cy="-70" rx="25" ry="18" fill="url(#gSkin)"/>
    <ellipse cy="-43" rx="35" ry="32" fill="url(#gSkin)"/>
    <path d="M-15-66q7 6 14 1M15-66q-7 6-14 1" fill="none" stroke="#d58d5c" stroke-width="1.500" stroke-linecap="round"/>
    <ellipse cy="-35" rx="2.200" ry="3" fill="#c47844"/><path d="M-20-20q20 9 40 0" fill="none" stroke="#d58d5c" stroke-width="1.400" stroke-linecap="round"/>
    <path d="M-22-90C-10-76-38-62-34-40-32-24-26-14-20-9-38-6-50-12-50-22-57-62-44-88-22-90Z" fill="url(#gGreen)"/>
    <path d="M22-90C10-76 38-62 34-40 32-24 26-14 20-9 38-6 50-12 50-22 57-62 44-88 22-90Z" fill="url(#gGreen)"/>
    <path d="M-22-90C-10-76-38-62-34-40-32-24-26-14-20-9M22-90C10-76 38-62 34-40 32-24 26-14 20-9" fill="none" stroke="#f4c552" stroke-width="2.600"/>
    <path d="M-44-34q4-4 7 0t-1 5M44-34q-4-4-7 0t1 5" fill="none" stroke="#f4c552" stroke-width="1.300"/>
    ${range(11, (i) => { const a = Math.PI * (0.08 + i * 0.084); return `<circle cx="${(Math.cos(a) * 23).toFixed(1)}" cy="${(-84 + Math.sin(a) * 20).toFixed(1)}" r="2.700" fill="#7a3a14" stroke="#e0a043" stroke-width=".6"/>`; })}
    <path d="M-45-70C-60-52-58-32-38-28l5-9c-9-4-7-15 0-23Z" fill="#23866a" stroke="#0e4439" stroke-width=".8"/>
    <path d="M-40-39l-5 13" stroke="#f4c552" stroke-width="3"/>
    <path d="M-42-37c8-3 19 0 20 6s-10 9-17 5z" fill="url(#gSkin)" stroke="#d58d5c" stroke-width=".7"/>
    <g class="head">
      <ellipse cx="-30" cy="-108" rx="6" ry="9" fill="#f3b788"/><ellipse cx="30" cy="-108" rx="6" ry="9" fill="#f3b788"/>
      <path d="M-31-112C-31-150 31-150 31-112 34-86 16-80 0-80S-34-86-31-112Z" fill="url(#gSkin)"/>
      <path d="M-15-84q15 7 30 0" fill="none" stroke="#dd9561" stroke-width="1.400"/>
      <path d="M-32-118C-36-154 36-154 32-118 20-127-20-127-32-118Z" fill="#6d1b3b"/>
      <path d="M-32-118C-20-128 20-128 32-118M-31-126C-18-136 18-136 31-126M-26-135C-14-142 14-142 26-135" fill="none" stroke="#f4c552" stroke-width="1.700"/>
      <circle cy="-129" r="4.200" fill="url(#gGold)"/><circle cy="-129" r="1.900" fill="#2f9e7c"/>
      <path d="M-15-114q5-4 10-1M5-115q5-3 10 1" fill="none" stroke="#4a2413" stroke-width="2.200" stroke-linecap="round"/>
      ${face(-107, '')}
      <path d="M-2-97q-7 0-12 3M2-97q7 0 12 3" fill="none" stroke="#4a2413" stroke-width="1.800" stroke-linecap="round"/>
      ${mouths(-93)}
    </g>
    <path d="M43-74C58-66 63-48 53-40l-10-4c3-6 0-12-7-17Z" fill="#23866a" stroke="#0e4439" stroke-width=".8"/>
    <g class="fan"><path d="M50-52 55-88" stroke="#7a4513" stroke-width="3" stroke-linecap="round"/>
      <path d="M55-82C34-88 32-112 45-122 50-128 62-128 67-121 79-110 75-86 55-82Z" fill="#d9b45a" stroke="#8a5a1c" stroke-width="1.300"/>
      <path d="M55-83 40-111M55-83 46-121M55-83 55-125M55-83 65-120M55-83 72-108" stroke="#8a5a1c" stroke-width=".9" opacity=".75"/>
      <path d="M41-105Q56-112 72-102" fill="none" stroke="#b8322a" stroke-width="1.600"/></g>
    <circle cx="51" cy="-55" r="7.500" fill="url(#gSkin)" stroke="#d58d5c" stroke-width=".7"/><path d="M46-56h8M46-53h7" stroke="#d58d5c" stroke-width="1"/>
  </g></g>`;

  const halo = `<g transform="translate(139 152)"><circle r="56" fill="url(#gHalo)"/>
    <g class="halo-rays">${range(16, (i) => `<path d="M-2.600-38 0-${i % 2 ? 50 : 57} 2.600-38Z" fill="#ffdf86" opacity=".8" transform="rotate(${i * 22.5})"/>`)}
      <circle r="37" fill="none" stroke="#ffe39a" stroke-width="1.800" stroke-dasharray="7 3"/></g>
    <circle r="33" fill="#ffd873" opacity=".28"/></g>`;

  const thanTai = `${halo}<g id="thanTai" class="figure" transform="translate(139 258)"><g class="breathe late">
    <ellipse rx="56" ry="7" fill="#2a0a06" opacity=".5"/>
    <path d="M-52-4C-60-40-46-84-22-88H22C46-84 60-40 52-4 30 5-30 5-52-4Z" fill="url(#gRobe)"/>
    <path d="M-52-6Q0 12 52-6" fill="none" stroke="#f4c552" stroke-width="3.500"/>
    <path d="M-46-12q6-9 13-2 5-9 12 0M46-12q-6-9-13-2-5-9-12 0" fill="none" stroke="#f4c552" stroke-width="1.500" stroke-linecap="round"/>
    <path d="M-16-88-4-52H4L16-88Z" fill="#fff3d6"/><path d="M-17-88-3-50M17-88 3-50" stroke="#f4c552" stroke-width="3"/>
    <rect x="-34" y="-27" width="68" height="8" rx="4" fill="#1f6b58" stroke="#f4c552" stroke-width="1.200"/>
    <g class="head">
      <ellipse cx="-28" cy="-104" rx="5" ry="9" fill="#f3b788"/><ellipse cx="28" cy="-104" rx="5" ry="9" fill="#f3b788"/>
      <path d="M-28-108C-28-140 28-140 28-108 30-84 14-78 0-78S-30-84-28-108Z" fill="url(#gSkin)"/>
      <g class="wings"><path d="M-27-124C-40-132-54-130-57-124-54-117-40-116-27-119Z" fill="#26120f" stroke="#f4c552" stroke-width="1.400"/>
        <path d="M27-124C40-132 54-130 57-124 54-117 40-116 27-119Z" fill="#26120f" stroke="#f4c552" stroke-width="1.400"/>
        <circle cx="-48" cy="-124" r="2" fill="#e8482f"/><circle cx="48" cy="-124" r="2" fill="#e8482f"/></g>
      <path d="M-30-116C-30-130-24-134-20-136-18-152 18-152 20-136 24-134 30-130 30-116 16-122-16-122-30-116Z" fill="#26120f"/>
      <path d="M-30-116C-16-122 16-122 30-116L29-122C16-128-16-128-29-122Z" fill="url(#gGold)"/>
      <path d="M-20-136Q0-142 20-136" fill="none" stroke="#f4c552" stroke-width="1.600"/>
      <path d="M0-139 5-132 0-125-5-132Z" fill="#e8482f" stroke="#f4c552" stroke-width="1.200"/>
      <path d="M-16-111q6-4 11 0M5-111q5-4 11 0" fill="none" stroke="#f4efe6" stroke-width="3" stroke-linecap="round"/>
      ${face(-103, '')}
      <path class="beard" d="M-24-94C-18-90-10-91 0-92 10-91 18-90 24-94 25-74 13-52 0-40-13-52-25-74-24-94Z" fill="url(#gBeard)" stroke="#c9bba8" stroke-width=".8"/>
      <path d="M-11-78Q-8-62-2-50M11-78Q8-62 2-50M0-76V-50" fill="none" stroke="#c9bba8" stroke-width="1"/>
      ${mouths(-88)}
      <path d="M0-94C-8-97-17-92-21-84-12-86-5-88 0-91 5-88 12-86 21-84 17-92 8-97 0-94Z" fill="#fff" stroke="#c9bba8" stroke-width=".7"/>
    </g>
    <path d="M-44-70C-60-46-44-24-18-28l1-13C-30-40-33-50-28-62Z" fill="#cf3422" stroke="#7c120c" stroke-width=".8"/>
    <path d="M44-70C60-46 44-24 18-28l-1-13C30-40 33-50 28-62Z" fill="#cf3422" stroke="#7c120c" stroke-width=".8"/>
    <path d="M-18-42V-27M18-42V-27" stroke="#f4c552" stroke-width="3.500"/>
    <g class="ingot"><path d="M-23-47C-15-40-11-42-8-43-7-56 7-56 8-43 11-42 15-40 23-47 24-32 14-25 0-25S-24-32-23-47Z" fill="url(#gGold)" stroke="#a8691a" stroke-width="1.100"/>
      <ellipse cy="-43" rx="8" ry="3" fill="#fff4c0" opacity=".8"/><path d="M-17-37q3 7 11 8" stroke="#fffbe0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/></g>
    <path d="M-18-39q9-3 9 4t-9 7zM18-39q-9-3-9 4t9 7z" fill="url(#gSkin)" stroke="#d58d5c" stroke-width=".7"/>
    <path class="twinkle" d="M14-56 16-49 23-47 16-45 14-38 12-45 5-47 12-49Z" fill="#fffbe0"/>
    <path class="twinkle late" d="M-15-52-13.500-48-9-46.500-13.500-45-15-41-16.500-45-21-46.500-16.500-48Z" fill="#fffbe0"/>
  </g></g>`;

  const candle = `<g><ellipse cx="80" cy="281" rx="15" ry="4" fill="#2a0a06" opacity=".45"/>
    <path d="M68 279q12 5 24 0l-6-5v-8h7l-3-7H70l-3 7h7v8z" fill="url(#gBronze)"/>
    <path d="M73 231q7-4 14 0v28q-7 3-14 0z" fill="#d8321f"/><path d="M75 232v26" stroke="#ff8b6b" stroke-width="2" opacity=".7"/>
    <ellipse cx="80" cy="231" rx="7" ry="2.500" fill="#ffb09a"/><path d="M73 231c0 7 3 9 3 5s3-1 3-4z" fill="#ff9e84"/>
    <path d="M80 231v-5" stroke="#3a1a10" stroke-width="1.400"/>
    <g class="flame"><path d="M80 204c6 8 8 13 6 18a6.300 6.300 0 0 1-12 0c-2-5 1-10 6-18Z" fill="url(#gFlame)"/><path d="M80 214c3 5 4 7 3 9a3 3 0 0 1-6 0c-1-2 0-4 3-9Z" fill="#fffbe6"/></g></g>`;

  const fruit = `<g id="fruit"><ellipse cx="129" cy="299" rx="32" ry="5" fill="#2a0a06" opacity=".45"/>
    <g fill="#f6cf38" stroke="#b98512" stroke-width=".9"><path d="M104 286c-8-9-8-20-3-26 1 10 7 18 17 24zM110 287c-6-11-4-22 2-27 0 11 4 19 13 25z"/></g>
    <circle cx="147" cy="277" r="10.500" fill="#e2392c"/><circle cx="143.500" cy="273.500" r="2.800" fill="#ff9c86"/><path d="M147 268q1-5 4-6" stroke="#5a3311" stroke-width="1.500" fill="none"/>
    <circle cx="128" cy="279" r="10" fill="#f58d1e"/><circle cx="125" cy="275.500" r="2.600" fill="#ffc987"/><path d="M128 269.500q5-5 9-2-3 4-9 2" fill="#3f8f3a"/>
    <circle cx="137" cy="265" r="9.500" fill="#f79a2a"/><circle cx="134" cy="262" r="2.400" fill="#ffd199"/><path d="M137 256q4-5 8-3-2 4-8 3" fill="#3f8f3a"/>
    <g fill="#6f3a96">${[[113, 283], [118, 279], [120, 285], [114, 277]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.800"/>`).join('')}</g>
    <path d="M99 285h60c-3 10-14 13-30 13s-27-3-30-13Z" fill="url(#gPorcelain)" stroke="#8d9aa6" stroke-width=".7"/>
    <path d="M106 291q5-4 10 0t10 0 10 0 10 0 6 0" fill="none" stroke="#2f62a8" stroke-width="1.300"/></g>`;

  const cup = (x) => `<g><path d="M${x - 9} 289h18c0 8-4 12-9 12s-9-4-9-12Z" fill="url(#gPorcelain)" stroke="#8d9aa6" stroke-width=".6"/>
    <ellipse cx="${x}" cy="289" rx="9" ry="2.700" fill="#f7fafc" stroke="#8d9aa6" stroke-width=".5"/><ellipse cx="${x}" cy="289.300" rx="7.300" ry="1.800" fill="#a65f1c"/>
    <path d="M${x - 5} 295q2.500-2.500 5 0t5 0" fill="none" stroke="#2f62a8" stroke-width="1"/></g>`;

  const coffee = `<g id="coffee" class="offering"><ellipse cx="272" cy="300" rx="13" ry="3" fill="#2a0a06" opacity=".45"/>
    <path d="M276 250 269 292" stroke="#f04f3c" stroke-width="2.500"/>
    <path d="M261 262h22l-2.500 37h-17z" fill="url(#gCoffee)"/>
    <g fill="#fff" opacity=".6"><rect x="264" y="264" width="7" height="7" rx="1.500" transform="rotate(14 267 267)"/><rect x="273" y="265" width="7" height="7" rx="1.500" transform="rotate(-12 276 268)"/><rect x="268" y="272" width="6" height="6" rx="1.500" transform="rotate(30 271 275)"/></g>
    <path d="M260 257h24l-3 43h-18z" fill="#fff" fill-opacity=".12" stroke="#f3fbff" stroke-width="1.500"/><path d="M264 262l1.500 32" stroke="#fff" stroke-width="1.700" opacity=".65"/></g>`;

  const tea = `<g id="tea" class="offering"><ellipse cx="311" cy="300" rx="22" ry="4" fill="#2a0a06" opacity=".45"/>
    <path d="M328 276c12-3 12 14 0 13" fill="none" stroke="#4f9c84" stroke-width="3.500"/><path d="M296 286c-9 0-9-10-13-13l4-1c5 2 5 7 11 7z" fill="#4f9c84"/>
    <ellipse cx="312" cy="284" rx="18" ry="14" fill="#7cc4a8" stroke="#2f6f5c" stroke-width=".8"/><path d="M299 279q4-7 12-7" stroke="#d9f5e8" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="312" cy="271.500" rx="10" ry="3" fill="#4f9c84"/><circle cx="312" cy="267" r="2.800" fill="#f0c067"/>
    <circle cx="313" cy="285" r="6" fill="#a5261a" stroke="#f0c067" stroke-width="1"/><text x="313" y="288.500" class="tea-mark">Lộc</text></g>`;

  const bowl = `<g id="bowl" role="button" tabindex="0" aria-label="Thắp hương"><title>Bấm để thắp hương</title>
    <g id="sticks"></g>
    <ellipse cx="210" cy="285" rx="27" ry="4.500" fill="#2a0a06" opacity=".5"/>
    <path d="M195 277l-4 9h7l3-7zM225 277l4 9h-7l-3-7z" fill="url(#gBronze)"/>
    <path d="M182 246c-8 0-9-11-2-12 6 0 5 7 2 7M238 246c8 0 9-11 2-12-6 0-5 7-2 7" fill="none" stroke="#d99a37" stroke-width="3.200" stroke-linecap="round"/>
    <path d="M181 246c-1 24 11 35 29 35s30-11 29-35Z" fill="url(#gBronze)" stroke="#6a390e" stroke-width=".8"/>
    <rect x="178" y="241" width="64" height="7" rx="3.500" fill="url(#gBronze)" stroke="#6a390e" stroke-width=".8"/>
    <path d="M192 266c0-8 10-9 11-2 1-8 13-8 13 0 1-7 12-6 11 2" fill="none" stroke="#7a4513" stroke-width="1.700" stroke-linecap="round"/>
    <circle cx="210" cy="256" r="3.500" fill="#b3261a" stroke="#ffe7a0"/>
    <rect x="172" y="170" width="76" height="116" fill="transparent"/></g>`;

  const altar = () => `<svg id="altar" viewBox="0 0 420 340" xmlns="http://www.w3.org/2000/svg">${defs}${frame}${table}${thanTai}${ongDia}
    ${mirror(candle)}${fruit}${coffee}${tea}${bowl}${cup(187)}${cup(210)}${cup(233)}</svg>`;

  const mo = () => `<svg viewBox="0 0 170 104" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="mBody" cx=".38" cy=".25" r=".85"><stop offset="0" stop-color="#e89a55"/><stop offset=".5" stop-color="#b0592a"/><stop offset="1" stop-color="#5e2410"/></radialGradient>
      <linearGradient id="mCushion" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e04630"/><stop offset="1" stop-color="#7c120c"/></linearGradient>
      <linearGradient id="mGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0ae"/><stop offset="1" stop-color="#b87a22"/></linearGradient></defs>
    <ellipse cx="78" cy="99" rx="56" ry="4.500" fill="#000" opacity=".35"/>
    <path d="M26 84c-6 4-6 13 2 14q50 5 100 0c8-1 8-10 2-14q-52-9-104 0Z" fill="url(#mCushion)" stroke="url(#mGold)" stroke-width="1.700"/>
    <path d="M30 91q48 6 96 0" fill="none" stroke="#f4c552" stroke-width="1.200" stroke-dasharray="3 3"/>
    <g id="moBody"><path d="M64 24c-2-14 26-14 25 0" fill="none" stroke="#7a3414" stroke-width="7" stroke-linecap="round"/><path d="M64 23c-1-11 24-11 24 0" fill="none" stroke="#d98a48" stroke-width="2" stroke-linecap="round"/>
      <path d="M78 20c30 0 47 17 47 38S106 90 78 90 31 79 31 58 48 20 78 20Z" fill="url(#mBody)" stroke="#4a1a0a" stroke-width="1.300"/>
      <path d="M36 66q42 13 84 0" fill="none" stroke="#2c0d05" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="66" r="4.500" fill="#2c0d05"/><circle cx="118" cy="66" r="4.500" fill="#2c0d05"/>
      <circle cx="51" cy="50" r="7" fill="none" stroke="#6b2b12" stroke-width="2"/><circle cx="51" cy="50" r="2.400" fill="#6b2b12"/>
      <circle cx="105" cy="50" r="7" fill="none" stroke="#6b2b12" stroke-width="2"/><circle cx="105" cy="50" r="2.400" fill="#6b2b12"/>
      <path d="M66 38q6 7 12 0 6 7 12 0M72 47q6 6 12 0M60 81q18 5 36 0" fill="none" stroke="#6b2b12" stroke-width="1.600" stroke-linecap="round"/>
      <path d="M50 34q10-9 24-9" fill="none" stroke="#ffd2a0" stroke-width="3.500" stroke-linecap="round" opacity=".65"/></g>
    <g id="mallet"><path d="M158 66 110 20" stroke="#5e2410" stroke-width="5.500" stroke-linecap="round"/><path d="M157 64 111 20" stroke="#c97b40" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="106" cy="16" rx="11" ry="8.500" transform="rotate(40 106 16)" fill="url(#mCushion)" stroke="#f4c552" stroke-width="1.300"/></g></svg>`;

  /** Biểu tượng nét cho các nút. */
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const icons = {
    incense: icon('<path d="M5 16h14c0 3-3 5-7 5s-7-2-7-5ZM12 16V8M8.500 16 7 9M15.500 16 17 9M12 5c-1.500-1 1.500-2 0-3"/>'),
    book: icon('<path d="M12 6c-2-2-5-2-8-1.500v14c3-.5 6-.5 8 1.500 2-2 5-2 8-1.500v-14C17 4 14 4 12 6Zm0 0v14"/>'),
    breath: icon('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.500" opacity=".7"/><circle cx="12" cy="12" r="10" opacity=".4"/>'),
    gift: icon('<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Zm11 1h1.500a2.500 2.500 0 0 1 0 5H16M8 6c-1-1.300 1-2 0-3.500M12 6c-1-1.300 1-2 0-3.500"/>'),
    settings: icon('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    pin: icon('<path d="M9 3h6l-1 6 4 4H6l4-4-1-6ZM12 13v8"/>'),
    sound: icon('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4Z"/><path class="on" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="off" d="m16 9.500 5 5m0-5-5 5"/>'),
    music: icon('<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>'),
    tray: icon('<path d="M6 18h12"/>'),
    close: icon('<path d="m6.500 6.500 11 11m0-11-11 11"/>')
  };

  return { altar, mo, icons };
})();
