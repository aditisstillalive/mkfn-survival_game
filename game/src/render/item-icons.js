// Item icons drawn in code, shared by the hotbar, crafting tree, journal and held-item sprite.

import { ITEMS } from '../data/items.js';

export function drawItemIcon(ctx, id, x, y, s) {
  const def = ITEMS[id];
  if (!def) return;
  const c = def.color;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 32, s / 32);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const fill = (col) => { ctx.fillStyle = col; ctx.fill(); };
  const stroke = (col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  const handle = () => { ctx.beginPath(); ctx.moveTo(-9, 11); ctx.lineTo(8, -8); stroke('#7a4e2a', 4); };
  switch (id) {
    case 'wood': case 'charcoal':
      for (const [ox, oy] of [[-4, 4], [4, 4], [0, -4]]) {
        ctx.beginPath(); ctx.ellipse(ox, oy, 9, 5, 0, 0, 7); fill(c);
        ctx.beginPath(); ctx.ellipse(ox + 7, oy, 2.5, 4.5, 0, 0, 7); fill(id === 'wood' ? '#d8b078' : '#555');
      }
      break;
    case 'stone': case 'iron_ore': case 'flint':
      ctx.beginPath(); ctx.moveTo(-11, 7); ctx.lineTo(-8, -6); ctx.lineTo(2, -11); ctx.lineTo(11, -3); ctx.lineTo(9, 8); ctx.closePath(); fill(c);
      ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(2, -11); ctx.lineTo(0, -1); ctx.closePath(); fill('rgba(255,255,255,0.25)');
      if (id === 'iron_ore') { ctx.fillStyle = '#e08a4a'; ctx.fillRect(-4, 0, 4, 3); ctx.fillRect(4, -4, 3, 3); }
      break;
    case 'iron':
      ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(-7, -4); ctx.lineTo(12, -4); ctx.lineTo(7, 6); ctx.closePath(); fill(c);
      ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(-4, -8); ctx.lineTo(14, -8); ctx.lineTo(12, -4); ctx.closePath(); fill('#eef3f6');
      break;
    case 'fiber': case 'feather':
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 3, 12); ctx.quadraticCurveTo(i * 5, 0, i * 2 + 4, -12); stroke(c, 2.5); }
      break;
    case 'resin': case 'gloam_shard': case 'frost_lily':
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(8, 0); ctx.lineTo(0, 12); ctx.lineTo(-8, 0); ctx.closePath(); fill(c);
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(3, -2); ctx.lineTo(-8, 0); ctx.closePath(); fill('rgba(255,255,255,0.4)');
      break;
    case 'clay': case 'hide':
      ctx.beginPath(); ctx.ellipse(0, 2, 12, 8, 0, 0, 7); fill(c);
      ctx.beginPath(); ctx.ellipse(-2, -1, 7, 4, 0, 0, 7); fill('rgba(255,255,255,0.18)');
      break;
    case 'bone':
      ctx.beginPath(); ctx.moveTo(-9, 9); ctx.lineTo(9, -9); stroke(c, 5);
      for (const [ox, oy] of [[-10, 7], [-7, 10], [10, -7], [7, -10]]) { ctx.beginPath(); ctx.arc(ox, oy, 3.5, 0, 7); fill(c); }
      break;
    case 'berries':
      for (const [ox, oy] of [[-5, 2], [4, 3], [0, -5], [6, -4], [-4, -6]]) { ctx.beginPath(); ctx.arc(ox, oy, 4.5, 0, 7); fill(c); }
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(3, -13); stroke('#3f8240', 2);
      break;
    case 'mushroom':
      ctx.fillStyle = '#efe4cf'; ctx.fillRect(-3, -2, 6, 12);
      ctx.beginPath(); ctx.ellipse(0, -2, 12, 9, 0, Math.PI, 0); fill('#c7553a');
      break;
    case 'herb':
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 6, 3, a, 0, 7); fill(c); }
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); fill('#e8fff0');
      break;
    case 'raw_meat': case 'cooked_meat':
      ctx.beginPath(); ctx.ellipse(-2, 0, 11, 8, -0.4, 0, 7); fill(c);
      ctx.beginPath(); ctx.moveTo(6, 4); ctx.lineTo(13, 10); stroke('#efe4cf', 4);
      if (id === 'cooked_meat') { ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(2, -5); stroke('#5a2a14', 2); }
      break;
    case 'stew':
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 9, 0, 0, Math.PI); fill('#5a3a20');
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 4, 0, 0, 7); fill(c);
      ctx.beginPath(); ctx.moveTo(-3, -4); ctx.quadraticCurveTo(-6, -9, -2, -13); stroke('rgba(255,255,255,0.6)', 1.5);
      break;
    case 'flask':
      ctx.beginPath(); ctx.arc(0, 4, 9, 0, 7); fill('#b86b4b');
      ctx.beginPath(); ctx.arc(0, 5, 6, 0, 7); fill(c);
      ctx.fillStyle = '#b86b4b'; ctx.fillRect(-3, -11, 6, 8);
      break;
    case 'bandage': case 'salve':
      ctx.fillStyle = c; ctx.fillRect(-10, -8, 20, 16);
      ctx.fillStyle = id === 'bandage' ? '#d84a4a' : '#2a8a5a'; ctx.fillRect(-2, -6, 4, 12); ctx.fillRect(-6, -2, 12, 4);
      break;
    case 'stone_axe': case 'iron_axe':
      handle();
      ctx.beginPath(); ctx.moveTo(4, -12); ctx.quadraticCurveTo(14, -10, 13, 0); ctx.lineTo(5, -5); ctx.closePath(); fill(c);
      break;
    case 'stone_pick': case 'iron_pick':
      handle();
      ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(8, -12, 14, 2); stroke(c, 4);
      break;
    case 'spear':
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(8, -8); stroke('#7a4e2a', 3);
      ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(14, -14); ctx.lineTo(10, -4); ctx.closePath(); fill(c);
      break;
    case 'iron_blade':
      ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(12, -12); stroke(c, 5);
      ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-4, 10); stroke('#d8b25a', 3);
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(-9, 9); stroke('#5a3a20', 4);
      break;
    case 'bow':
      ctx.beginPath(); ctx.arc(-6, 6, 16, -1.75, 0.2); stroke(c, 3.5);
      ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(10, 9); stroke('#efe4cf', 1);
      break;
    case 'arrow':
      ctx.beginPath(); ctx.moveTo(-11, 11); ctx.lineTo(10, -10); stroke(c, 2);
      ctx.beginPath(); ctx.moveTo(12, -12); ctx.lineTo(5, -9); ctx.lineTo(9, -5); ctx.closePath(); fill('#59606b');
      ctx.beginPath(); ctx.moveTo(-11, 11); ctx.lineTo(-11, 5); ctx.moveTo(-11, 11); ctx.lineTo(-5, 11); stroke('#e6e6e6', 2);
      break;
    case 'torch':
      ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(4, -4); stroke('#7a4e2a', 4);
      ctx.beginPath(); ctx.arc(5, -7, 6, 0, 7); fill('#ff9a2e');
      ctx.beginPath(); ctx.arc(5, -8, 3, 0, 7); fill('#ffe27a');
      break;
    case 'lantern':
      ctx.fillStyle = '#3a3a40'; ctx.fillRect(-7, -10, 14, 4); ctx.fillRect(-7, 8, 14, 3);
      ctx.fillStyle = c; ctx.fillRect(-6, -6, 12, 14);
      ctx.beginPath(); ctx.arc(0, 1, 3, 0, 7); fill('#fff');
      ctx.beginPath(); ctx.arc(0, -13, 3, Math.PI, 0); stroke('#3a3a40', 2);
      break;
    case 'fur_cloak': case 'hide_armor':
      ctx.beginPath(); ctx.moveTo(-8, -11); ctx.lineTo(8, -11); ctx.lineTo(12, 11); ctx.lineTo(-12, 11); ctx.closePath(); fill(c);
      ctx.beginPath(); ctx.moveTo(-8, -11); ctx.lineTo(8, -11); stroke('#e8dcc8', 3);
      break;
    case 'ember_charm':
      ctx.beginPath(); ctx.arc(0, 3, 8, 0, 7); fill(c);
      ctx.beginPath(); ctx.arc(0, 3, 4, 0, 7); fill('#ffe27a');
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(0, -13); ctx.lineTo(6, -4); stroke('#c9a26a', 1.5);
      break;
    case 'rope':
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, 7); stroke(c, 3.5);
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 4, 0, 0, 7); stroke('#a88a4a', 3);
      ctx.beginPath(); ctx.moveTo(10, 3); ctx.lineTo(14, 11); stroke(c, 3);
      break;
    case 'plank':
      for (const oy of [-6, 1, 8]) { ctx.fillStyle = oy === 1 ? '#a87442' : c; ctx.fillRect(-13, oy - 3, 26, 6); }
      ctx.fillStyle = 'rgba(60,30,10,0.4)'; ctx.fillRect(-6, -8, 1.5, 18); ctx.fillRect(5, -8, 1.5, 18);
      break;
    case 'shell': case 'shell_guard':
      ctx.beginPath(); ctx.moveTo(-12, 6); ctx.quadraticCurveTo(0, -18, 12, 6); ctx.closePath(); fill(c);
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(i * 5, -5 + Math.abs(i) * 2); stroke('rgba(120,40,20,0.6)', 1.5); }
      if (id === 'shell_guard') { ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(10, 8); stroke('#c8a86a', 3); }
      break;
    case 'seeds':
      for (const [ox, oy] of [[-5, -3], [3, -6], [6, 3], [-2, 5], [-8, 4]]) { ctx.beginPath(); ctx.ellipse(ox, oy, 3, 2, ox, 0, 7); fill(c); }
      break;
    case 'raw_fish': case 'cooked_fish':
      ctx.beginPath(); ctx.ellipse(-2, 0, 11, 6, 0, 0, 7); fill(c);
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(14, -6); ctx.lineTo(14, 6); ctx.closePath(); fill(c);
      ctx.beginPath(); ctx.arc(-8, -1, 1.5, 0, 7); fill('#111');
      if (id === 'cooked_fish') { ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-1, 4); ctx.moveTo(1, -4); ctx.lineTo(4, 4); stroke('#5a2a14', 1.5); }
      break;
    case 'tea':
      ctx.fillStyle = '#e8dcc8'; ctx.fillRect(-9, -4, 16, 14);
      ctx.beginPath(); ctx.arc(9, 3, 4, -1.5, 1.5); stroke('#e8dcc8', 2.5);
      ctx.fillStyle = c; ctx.fillRect(-7, -2, 12, 4);
      ctx.beginPath(); ctx.moveTo(-3, -7); ctx.quadraticCurveTo(-6, -11, -2, -14); stroke('rgba(255,255,255,0.6)', 1.5);
      break;
    case 'fire_arrow':
      ctx.beginPath(); ctx.moveTo(-11, 11); ctx.lineTo(10, -10); stroke('#d9c49a', 2);
      ctx.beginPath(); ctx.arc(10, -10, 5, 0, 7); fill('#ff8a2e');
      ctx.beginPath(); ctx.arc(10, -11, 2.5, 0, 7); fill('#ffe27a');
      break;
    case 'rod':
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.quadraticCurveTo(0, -4, 12, -12); stroke(c, 2.5);
      ctx.beginPath(); ctx.moveTo(12, -12); ctx.lineTo(12, 4); stroke('rgba(240,240,230,0.8)', 1);
      ctx.beginPath(); ctx.arc(12, 6, 2.5, 0, 7); fill('#e0473b');
      break;
    case 'frost_mantle':
      ctx.beginPath(); ctx.moveTo(-8, -11); ctx.lineTo(8, -11); ctx.lineTo(13, 11); ctx.lineTo(-13, 11); ctx.closePath(); fill(c);
      ctx.beginPath(); ctx.moveTo(-8, -11); ctx.lineTo(8, -11); stroke('#ffffff', 3);
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 6); ctx.moveTo(-4, 1); ctx.lineTo(4, 1); stroke('#7ab8e0', 1.5);
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); fill(c);
  }
  ctx.restore();
}
