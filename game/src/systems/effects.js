// Juice: particles, floating damage and pickup numbers, screen shake and hit-stop.

export function createEffects() {
  return { particles: [], texts: [], shake: 0, hitStop: 0, hurtFlash: 0, pickups: [] };
}

export function burst(fx, rng, x, y, color, count = 8, speed = 120, life = 0.6, size = 3, gravity = 0) {
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2, v = speed * (0.4 + rng() * 0.8);
    fx.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - gravity * 0.3, life, max: life, color, size: size * (0.6 + rng() * 0.8), gravity });
  }
}

export function ember(fx, rng, x, y) {
  fx.particles.push({ x: x + rng.range(-6, 6), y, vx: rng.range(-12, 12), vy: rng.range(-60, -30), life: 1.1, max: 1.1, color: rng() < 0.5 ? '#ffb347' : '#ff6a2b', size: rng.range(1.5, 3), gravity: 0, glow: true });
}

export function floatText(fx, x, y, text, color = '#fff', big = false) {
  fx.texts.push({ x, y, text, color, life: 1.2, max: 1.2, big, vy: -38 });
}

// A pickup icon that flies from the world to the hotbar.
export function flyPickup(fx, x, y, id, n) {
  fx.pickups.push({ x, y, id, n, t: 0 });
}

export function shake(fx, amount) {
  fx.shake = Math.min(18, fx.shake + amount);
}

export function updateEffects(fx, dt) {
  for (const p of fx.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.vx *= 1 - dt * 2;
    p.vy *= 1 - dt * (p.gravity ? 0.5 : 2);
  }
  fx.particles = fx.particles.filter((p) => p.life > 0);
  if (fx.particles.length > 900) fx.particles.splice(0, fx.particles.length - 900);
  for (const t of fx.texts) {
    t.life -= dt;
    t.y += t.vy * dt;
    t.vy *= 1 - dt * 1.5;
  }
  fx.texts = fx.texts.filter((t) => t.life > 0);
  for (const p of fx.pickups) p.t += dt * 1.6;
  fx.pickups = fx.pickups.filter((p) => p.t < 1);
  fx.shake = Math.max(0, fx.shake - dt * 30);
  fx.hurtFlash = Math.max(0, fx.hurtFlash - dt * 2);
}
