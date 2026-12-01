// The HUD's carved-wood-and-parchment look: framed panels, outlined text, vital bars, vital icons
// and clickable regions, so the interface is drawn in the same hand as the world.

export const FONT = "Georgia, 'Palatino Linotype', 'Times New Roman', serif";

export function woodPanel(ctx, x, y, w, h, alpha = 0.9) {
  ctx.save();
  ctx.fillStyle = `rgba(30,19,11,${alpha})`;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(140,95,55,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0.15)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#8a5d36';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,160,0.18)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 5);
  ctx.stroke();
  ctx.fillStyle = '#d8b25a';
  for (const [nx, ny] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
    ctx.beginPath(); ctx.arc(nx, ny, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function parchment(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#e6d2a6';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.7);
  g.addColorStop(0, 'rgba(255,250,230,0.3)');
  g.addColorStop(1, 'rgba(120,80,30,0.35)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color = '#f4e6c8', align = 'left', weight = 'bold', outline = true) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(15,9,5,0.9)';
    ctx.lineWidth = Math.max(2, size / 5);
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function bar(ctx, x, y, w, h, frac, color, pulse = 0) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 1) {
    ctx.fillStyle = color;
    roundRect(ctx, x + 2, y + 2, fw, h - 4, (h - 4) / 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, x + 4, y + 3, Math.max(0, fw - 4), (h - 4) / 3, 2);
    ctx.fill();
  }
  if (pulse > 0) {
    ctx.strokeStyle = `rgba(255,80,60,${pulse})`;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, h / 2);
    ctx.stroke();
  }
}

export function vitalIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 20, s / 20);
  ctx.lineCap = 'round';
  switch (kind) {
    case 'hp':
      ctx.fillStyle = '#e0473b';
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-12, -1, -6, -11, 0, -4); ctx.bezierCurveTo(6, -11, 12, -1, 0, 8); ctx.fill();
      break;
    case 'hunger':
      ctx.fillStyle = '#c87a3a';
      ctx.beginPath(); ctx.ellipse(-2, -2, 7, 6, -0.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#efe4cf'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(8, 8); ctx.stroke();
      break;
    case 'thirst':
      ctx.fillStyle = '#3fa9e6';
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(8, 2, 0, 8); ctx.quadraticCurveTo(-8, 2, 0, -9); ctx.fill();
      break;
    case 'warmth':
      ctx.fillStyle = '#ff7a3a';
      ctx.beginPath(); ctx.moveTo(-6, 8); ctx.quadraticCurveTo(-9, -2, 0, -10); ctx.quadraticCurveTo(9, -2, 6, 8); ctx.fill();
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath(); ctx.moveTo(-3, 8); ctx.quadraticCurveTo(-4, 1, 0, -3); ctx.quadraticCurveTo(4, 1, 3, 8); ctx.fill();
      break;
    case 'stamina':
      ctx.fillStyle = '#7fd16a';
      ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(-6, 2); ctx.lineTo(0, 2); ctx.lineTo(-2, 10); ctx.lineTo(6, -2); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
      break;
  }
  ctx.restore();
}

export function hit(G, x, y, w, h, fn, hover = null) {
  G.ui.hits.push({ x, y, w, h, fn, hover });
}
