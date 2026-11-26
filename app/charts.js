// DataNusa — chart helpers.
// Small dependency-free canvas charts: a bar chart, a line chart and a
// horizontal bar chart. Every chart draws from plain arrays, uses the
// site palette, scales for the device pixel ratio, and labels its axes
// and values so a screenshot reads without hovering.

export const PALETTE = {
  teal: '#0f766e',
  tealLight: '#14b8a6',
  navy: '#0c2d48',
  amber: '#d97706',
  slate: '#64748b',
  grid: '#e2e8f0',
  text: '#0f172a',
  danger: '#b91c1c',
};

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 640;
  canvas.style.height = heightCss + 'px';
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: widthCss, h: heightCss };
}

function niceMax(values) {
  const max = Math.max(...values.map((v) => Math.abs(v)));
  if (max === 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const norm = max / pow;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return step * pow;
}

// Wide tick labels (for example "Rp 23.145") need a wider left gutter
// than short ones ("5,03%"): measure the five tick texts and grow the
// padding so no label is ever clipped by the canvas edge.
function leftPadForLabels(ctx, texts, minPad = 52) {
  ctx.font = '11px system-ui, sans-serif';
  let maxW = 0;
  for (const t of texts) maxW = Math.max(maxW, ctx.measureText(t).width);
  return Math.max(minPad, Math.ceil(maxW) + 16);
}

function tickTexts(yMin, yMax, fmt) {
  const out = [];
  for (let i = 0; i <= 4; i++) out.push(fmt(yMin + ((yMax - yMin) * i) / 4));
  return out;
}

// Keep a centred label inside the canvas instead of letting its half
// hang off the left or right edge.
function clampLabelX(x, w) {
  return Math.max(30, Math.min(w - 30, x));
}

function drawAxes(ctx, pad, w, h, yMin, yMax, yLabel) {
  ctx.strokeStyle = PALETTE.grid;
  ctx.fillStyle = PALETTE.slate;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const ticks = 4;
  for (let i = 0; i <= ticks; i++) {
    const value = yMin + ((yMax - yMin) * i) / ticks;
    const y = pad.top + ((h - pad.top - pad.bottom) * (1 - i / ticks));
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillText(yLabel(value), pad.left - 8, y);
  }
}

// Vertical bar chart. Negative values draw below the zero line.
export function drawBarChart(canvas, labels, values, options = {}) {
  const { ctx, w, h } = setupCanvas(canvas, options.height || 240);
  const fmt = options.format || ((v) => String(v));
  const color = options.color || PALETTE.teal;
  const negColor = options.negativeColor || PALETTE.danger;
  const max = niceMax(values);
  const min = Math.min(0, ...values);
  const lo = min < 0 ? -niceMax(values.map((v) => Math.min(0, v))) : 0;
  const span = max - lo;
  const pad = { top: 24, right: 12, bottom: 28, left: leftPadForLabels(ctx, tickTexts(lo, max, fmt)) };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const zeroY = pad.top + (plotH * (max / span));
  drawAxes(ctx, pad, w, h, lo, max, fmt);
  const slot = plotW / values.length;
  const barW = Math.min(46, slot * 0.62);
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  values.forEach((value, i) => {
    const x = pad.left + slot * i + (slot - barW) / 2;
    const y = pad.top + (plotH * ((max - Math.max(value, 0)) / span));
    const barH = Math.abs(value) * (plotH / span);
    ctx.fillStyle = value < 0 ? negColor : color;
    ctx.fillRect(x, value < 0 ? zeroY : y, barW, Math.max(barH, 1));
    ctx.fillStyle = PALETTE.text;
    ctx.textBaseline = 'bottom';
    ctx.fillText(fmt(value), clampLabelX(x + barW / 2, w), (value < 0 ? zeroY + barH : y) - 4);
    ctx.fillStyle = PALETTE.slate;
    ctx.textBaseline = 'top';
    ctx.fillText(labels[i], x + barW / 2, h - pad.bottom + 6);
  });
  if (min < 0) {
    ctx.strokeStyle = PALETTE.slate;
    ctx.beginPath();
    ctx.moveTo(pad.left, zeroY);
    ctx.lineTo(w - pad.right, zeroY);
    ctx.stroke();
  }
}

// Line chart with dots and value labels.
export function drawLineChart(canvas, labels, values, options = {}) {
  const { ctx, w, h } = setupCanvas(canvas, options.height || 240);
  const fmt = options.format || ((v) => String(v));
  const color = options.color || PALETTE.teal;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const padSpan = Math.max((hi - lo) * 0.15, 0.5);
  const yMin = lo - padSpan;
  const yMax = hi + padSpan;
  const pad = { top: 26, right: 16, bottom: 28, left: leftPadForLabels(ctx, tickTexts(yMin, yMax, fmt)) };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  drawAxes(ctx, pad, w, h, yMin, yMax, fmt);
  const xs = values.map((_, i) => pad.left + (plotW * i) / (values.length - 1));
  const ys = values.map((v) => pad.top + (plotH * (1 - (v - yMin) / (yMax - yMin))));
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  xs.forEach((x, i) => (i === 0 ? ctx.moveTo(x, ys[i]) : ctx.lineTo(x, ys[i])));
  ctx.stroke();
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  values.forEach((value, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(xs[i], ys[i], 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(xs[i], ys[i], 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.textBaseline = 'bottom';
    const label = fmt(value);
    let lx = xs[i];
    let align = 'center';
    if (i === 0) { align = 'left'; lx = xs[i] + 8; }
    if (i === values.length - 1) { align = 'right'; lx = xs[i] - 8; }
    const ly = ys[i] - 8;
    ctx.textAlign = align;
    const tw = ctx.measureText(label).width;
    const rx = align === 'center' ? lx - tw / 2 - 3 : align === 'left' ? lx - 3 : lx - tw - 3;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(rx, ly - 11, tw + 6, 14);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(label, lx, ly);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.slate;
    ctx.textBaseline = 'top';
    ctx.fillText(labels[i], clampLabelX(xs[i], w), h - pad.bottom + 6);
  });
}

// Horizontal bars, best for ranked lists such as provinces.
export function drawHBarChart(canvas, labels, values, options = {}) {
  const rowH = options.rowHeight || 30;
  const { ctx, w, h } = setupCanvas(canvas, values.length * rowH + 16);
  const fmt = options.format || ((v) => String(v));
  const color = options.color || PALETTE.teal;
  const max = niceMax(values);
  const labelW = options.labelWidth || 132;
  const pad = { top: 8, right: 56, bottom: 8, left: labelW };
  const barMax = w - pad.left - pad.right;
  ctx.font = '12px system-ui, sans-serif';
  values.forEach((value, i) => {
    const y = pad.top + i * rowH;
    const barW = Math.max(2, (value / max) * barMax);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(labels[i], pad.left - 10, y + rowH / 2 - 4);
    ctx.fillStyle = color;
    ctx.fillRect(pad.left, y + 4, barW, rowH - 12);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.fillText(fmt(value), pad.left + barW + 8, y + rowH / 2 - 4);
  });
}
