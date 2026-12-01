// Island weather: clear, overcast, rain, storm and fog drift in and out; each chills, wets or blinds.

const W = (name, chill, wet, fog, weight, min, max) => ({ name, chill, wet, fog, weight, min, max });
const KINDS = {
  clear: W('Clear', 0, 0, 0, 5, 50, 110),
  overcast: W('Overcast', 2, 0, 0.1, 3, 40, 80),
  rain: W('Rain', 5, 1, 0.15, 3, 40, 90),
  storm: W('Storm', 9, 1.6, 0.25, 1.5, 30, 60),
  fog: W('Fog', 3, 0.2, 0.6, 2, 40, 80),
};

export const createWeather = (kind = 'clear') => ({ kind, level: 1, timer: 70, flash: 0, boltIn: 6, wind: 0.3, age: 0 });
export const weatherInfo = (w) => KINDS[w.kind];

export function updateWeather(w, dt, rng, day) {
  if ((w.timer -= dt) <= 0) {
    const entries = Object.entries(KINDS), weight = ([k, d]) => d.weight * (k === 'storm' ? 1 + day * 0.15 : 1);
    let r = rng() * entries.reduce((s, e) => s + weight(e), 0);
    const [kind, def] = entries.find((e) => (r -= weight(e)) <= 0) || entries[0];
    Object.assign(w, { kind, level: 0, timer: rng.range(def.min, def.max) });
  }
  w.age += dt;
  w.level = Math.min(1, w.level + dt * 0.2);
  w.wind = 0.3 + Math.sin(w.age * 0.1) * 0.2 + (w.kind === 'storm' ? 0.8 : 0);
  w.flash = Math.max(0, w.flash - dt * 2.5);
  if (w.kind !== 'storm' || (w.boltIn -= dt) > 0) return null;
  w.flash = 1;
  w.boltIn = rng.range(4, 11);
  return 'thunder';
}

export const weatherChill = (w) => KINDS[w.kind].chill * w.level;
export const weatherWetness = (w) => KINDS[w.kind].wet * w.level;
export const weatherFog = (w) => KINDS[w.kind].fog * w.level;
