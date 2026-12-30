'use strict';
/** Tính kích thước và vị trí cửa sổ. Mọi hình chữ nhật có dạng { x, y, width, height }. */
const BASE = { width: 420, height: 620 };
const MIN_SCALE = 0.5;
const MAX_SCALE = 2;
const SNAP = 28; // thả cửa sổ cách mép màn hình chừng này thì hút sát mép

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Tỷ lệ lớn nhất còn nằm gọn trong màn hình. */
const maxScale = (area) => clamp(Math.min(area.width / BASE.width, area.height / BASE.height), MIN_SCALE, MAX_SCALE);

const sizeAt = (scale) => ({ width: Math.round(BASE.width * scale), height: Math.round(BASE.height * scale) });

/** Đổi cỡ nhưng giữ nguyên góc gần màn hình nhất, để cửa sổ đang nằm ở góc vẫn ở góc đó. */
function resized(bounds, scale, area) {
  const size = sizeAt(clamp(scale, MIN_SCALE, maxScale(area)));
  const right = bounds.x + bounds.width / 2 > area.x + area.width / 2;
  const bottom = bounds.y + bounds.height / 2 > area.y + area.height / 2;
  const x = right ? bounds.x + bounds.width - size.width : bounds.x;
  const y = bottom ? bounds.y + bounds.height - size.height : bounds.y;
  return {
    x: clamp(x, area.x, area.x + area.width - size.width),
    y: clamp(y, area.y, area.y + area.height - size.height),
    ...size
  };
}

/** Kéo một góc đi (dx, dy). */
function dragged(bounds, corner, dx, dy, area) {
  const width = bounds.width + (corner.endsWith('left') ? -dx : dx);
  const height = bounds.height + (corner.startsWith('top') ? -dy : dy);
  return stretched(bounds, corner, { width, height }, area);
}

/** Đổi cỡ khi kéo mép hoặc góc (edge) tới cỡ mong muốn: giữ đúng tỷ lệ, phía đối diện đứng yên. */
function stretched(bounds, edge, wanted, area) {
  const left = edge.endsWith('left');
  const top = edge.startsWith('top');
  const byWidth = wanted.width / BASE.width;
  const byHeight = wanted.height / BASE.height;
  const scale = { left: byWidth, right: byWidth, top: byHeight, bottom: byHeight }[edge] ?? Math.max(byWidth, byHeight);
  const size = sizeAt(clamp(scale, MIN_SCALE, maxScale(area)));
  return {
    x: left ? bounds.x + bounds.width - size.width : bounds.x,
    y: top ? bounds.y + bounds.height - size.height : bounds.y,
    ...size
  };
}

/** Hút sát mép hoặc góc khi được thả gần đó. */
function snapped(bounds, area) {
  const near = (start, length, from, span) => {
    if (Math.abs(start - from) <= SNAP) return from;
    if (Math.abs(start + length - from - span) <= SNAP) return from + span - length;
    return start;
  };
  return { ...bounds, x: near(bounds.x, bounds.width, area.x, area.width), y: near(bounds.y, bounds.height, area.y, area.height) };
}

/** corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' */
function cornered(bounds, corner, area) {
  return {
    ...bounds,
    x: corner.endsWith('left') ? area.x : area.x + area.width - bounds.width,
    y: corner.startsWith('top') ? area.y : area.y + area.height - bounds.height
  };
}

module.exports = { BASE, MIN_SCALE, MAX_SCALE, clamp, maxScale, sizeAt, resized, dragged, stretched, snapped, cornered };
