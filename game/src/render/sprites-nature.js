// Hand-drawn (in code) resource nodes: whitebark and needle pines, snags, boulders, iron veins,
// berry bushes, reeds, glowing moonwort and frost lilies.

export function shadow(ctx, x, y, rx, ry, a = 0.28) {
  ctx.fillStyle = `rgba(10,15,10,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

const blob = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

export function drawNode(ctx, n, time, nearPlayer) {
  const sx = n.shake ? Math.sin(time * 60) * n.shake * 2.5 : 0;
  const x = n.x + sx, y = n.y, v = n.variant;
  switch (n.type) {
    case 'tree': return drawWhitebark(ctx, x, y, v, time, nearPlayer);
    case 'pine': return drawPine(ctx, x, y, v, time, nearPlayer);
    case 'deadtree': return drawSnag(ctx, x, y, v);
    case 'rock': return drawRock(ctx, x, y, v, false);
    case 'ore': return drawRock(ctx, x, y, v, true);
    case 'flint': return drawFlint(ctx, x, y);
    case 'clay': return drawClay(ctx, x, y);
    case 'bush': return drawBush(ctx, x, y, v, n.depleted);
    case 'herb': return drawGlowPlant(ctx, x, y, time, '#6fd18a', '#c8ffd8');
    case 'frost_lily': return drawGlowPlant(ctx, x, y, time, '#9fd8ff', '#f0fbff');
    case 'reeds': return drawReeds(ctx, x, y, v, time);
    case 'mushroom': return drawMushrooms(ctx, x, y, v);
  }
}

function drawWhitebark(ctx, x, y, v, time, fade) {
  shadow(ctx, x + 6, y + 3, 22, 9);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(x - 3.5, y - 26, 7, 28);
  ctx.fillStyle = '#3a332a';
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 3.5 + (i % 2) * 3, y - 22 + i * 6, 3, 1.5);
  ctx.globalAlpha = fade ? 0.45 : 1;
  const sway = Math.sin(time * 1.3 + v * 9) * 1.5;
  const hue = v < 0.33 ? ['#4f8a3a', '#6aa848', '#8cc65a'] : v < 0.66 ? ['#5a8f34', '#76ad42', '#a2c95a'] : ['#8a8f2a', '#b0a83a', '#d6c25a'];
  blob(ctx, x - 9 + sway, y - 34, 12, hue[0]);
  blob(ctx, x + 9 + sway, y - 36, 12, hue[0]);
  blob(ctx, x + sway, y - 46, 14, hue[1]);
  blob(ctx, x - 4 + sway, y - 40, 10, hue[1]);
  blob(ctx, x + 3 + sway, y - 50, 6, hue[2]);
  blob(ctx, x - 8 + sway, y - 40, 4, hue[2]);
  ctx.globalAlpha = 1;
}

function drawPine(ctx, x, y, v, time, fade) {
  shadow(ctx, x + 7, y + 3, 18, 8);
  ctx.fillStyle = '#4a3324';
  ctx.fillRect(x - 3, y - 12, 6, 14);
  ctx.globalAlpha = fade ? 0.45 : 1;
  const sway = Math.sin(time * 1.1 + v * 7) * 1.2;
  const tiers = [['#1f4a2e', 20, -10], ['#265a36', 16, -24], ['#2f6b3f', 12, -37], ['#3a7d49', 8, -48]];
  for (const [col, w, dy] of tiers) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w + sway * (dy / -48), y + dy);
    ctx.lineTo(x + w + sway * (dy / -48), y + dy);
    ctx.lineTo(x + sway * ((dy - 18) / -48), y + dy - 20);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath(); ctx.moveTo(x + sway, y - 66); ctx.lineTo(x + 10, y - 14); ctx.lineTo(x + 2, y - 14); ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSnag(ctx, x, y, v) {
  shadow(ctx, x + 5, y + 2, 12, 5);
  ctx.strokeStyle = '#4b3f38';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x + 1, y - 34); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 18); ctx.lineTo(x - 12, y - 30);
  ctx.moveTo(x + 1, y - 26); ctx.lineTo(x + 12, y - 38 - v * 6);
  ctx.moveTo(x - 7, y - 25); ctx.lineTo(x - 10, y - 40);
  ctx.stroke();
}

function drawRock(ctx, x, y, v, ore) {
  shadow(ctx, x + 4, y + 4, 17, 7);
  const base = ore ? '#6e5f58' : v < 0.5 ? '#8d9096' : '#7f8288';
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 3); ctx.lineTo(x - 13, y - 9); ctx.lineTo(x - 4, y - 17); ctx.lineTo(x + 9, y - 15);
  ctx.lineTo(x + 16, y - 4); ctx.lineTo(x + 14, y + 4); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.moveTo(x - 13, y - 9); ctx.lineTo(x - 4, y - 17); ctx.lineTo(x + 2, y - 8); ctx.lineTo(x - 8, y - 3); ctx.fill();
  ctx.strokeStyle = 'rgba(20,20,25,0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + 2, y - 8); ctx.lineTo(x + 6, y + 2); ctx.stroke();
  if (ore) {
    ctx.fillStyle = '#e08a4a';
    for (const [ox, oy] of [[-7, -6], [5, -10], [8, -2], [-2, -1]]) ctx.fillRect(x + ox, y + oy, 3.5, 2.5);
    ctx.fillStyle = '#ffd08a';
    ctx.fillRect(x + 5, y - 10, 1.5, 1.5);
  }
}

function drawFlint(ctx, x, y) {
  ctx.fillStyle = '#3d424a';
  for (const [ox, oy, s] of [[-5, 0, 5], [3, -2, 4], [0, 4, 3.5]]) {
    ctx.beginPath(); ctx.moveTo(x + ox - s, y + oy); ctx.lineTo(x + ox, y + oy - s); ctx.lineTo(x + ox + s, y + oy + 1); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(200,220,255,0.5)';
  ctx.fillRect(x - 5, y - 3, 2, 1.5);
}

function drawClay(ctx, x, y) {
  ctx.fillStyle = '#9c563a';
  ctx.beginPath(); ctx.ellipse(x, y, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c47452';
  ctx.beginPath(); ctx.ellipse(x - 2, y - 2, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawBush(ctx, x, y, v, depleted) {
  shadow(ctx, x + 3, y + 3, 13, 5);
  blob(ctx, x - 6, y - 5, 8, '#2f6a32');
  blob(ctx, x + 6, y - 5, 8, '#2f6a32');
  blob(ctx, x, y - 10, 9, '#3f8240');
  if (depleted) return;
  ctx.fillStyle = '#e0344c';
  for (const [ox, oy] of [[-6, -8], [4, -12], [7, -4], [-1, -3], [-8, -2]]) {
    ctx.beginPath(); ctx.arc(x + ox, y + oy, 2.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffb0b8';
  ctx.fillRect(x + 3, y - 13, 1.2, 1.2);
}

function drawGlowPlant(ctx, x, y, time, color, glow) {
  const pulse = 0.5 + Math.sin(time * 2 + x) * 0.25;
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 4, y - 4 + Math.sin(a) * 2.5, 4, 2, a, 0, 7); ctx.fill();
  }
  ctx.fillStyle = glow;
  ctx.globalAlpha = pulse;
  ctx.beginPath(); ctx.arc(x, y - 5, 3, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}

function drawReeds(ctx, x, y, v, time) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const ox = (i - 2.5) * 3, h = 14 + ((i * 7 + v * 10) % 8);
    const sway = Math.sin(time * 2 + i + x * 0.1) * 2;
    ctx.strokeStyle = i % 2 ? '#a7b45a' : '#7f9a44';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + ox, y + 3); ctx.lineTo(x + ox + sway, y - h); ctx.stroke();
    if (i % 3 === 0) { ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x + ox + sway - 1.5, y - h - 5, 3, 6); }
  }
}

function drawMushrooms(ctx, x, y, v) {
  for (const [ox, oy, s] of [[-4, 0, 1], [4, -2, 0.8], [0, 3, 0.65]]) {
    ctx.fillStyle = '#efe4cf';
    ctx.fillRect(x + ox - 1.5 * s, y + oy - 6 * s, 3 * s, 6 * s);
    ctx.fillStyle = v < 0.5 ? '#c7553a' : '#b58a5a';
    ctx.beginPath(); ctx.ellipse(x + ox, y + oy - 6 * s, 6 * s, 4 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + ox - 2 * s, y + oy - 8 * s, 1.5, 1.5);
  }
}
