// Island weather: clear, overcast, rain, storm and fog drift in and out; each chills, wets or blinds.

const KINDS = {
  clear:    { name: 'Clear',    chill: 0,  wet: 0,   fog: 0,    weight: 5, min: 50, max: 110 },
  overcast: { name: 'Overcast', chill: 2,  wet: 0,   fog: 0.1,  weight: 3, min: 40, max: 80 },
  rain:     { name: 'Rain',     chill: 5,  wet: 1,   fog: 0.15, weight: 3, min: 40, max: 90 },
  storm:    { name: 'Storm',    chill: 9,  wet: 1.6, fog: 0.25, weight: 1.5, min: 30, max: 60 },
  fog:      { name: 'Fog',      chill: 3,  wet: 0.2, fog: 0.6,  weight: 2, min: 40, max: 80 },
};

export const WEATHER_KINDS = Object.keys(KINDS);

export function createWeather(kind = 'clear') {
  return { kind, level: 1, timer: 70, next: null, flash: 0, boltIn: 6, wind: 0.3, rainBarrelFill: 0 };
}

export function weatherInfo(w) {
  return KINDS[w.kind];
}

export function updateWeather(w, dt, rng, day) {
  w.timer -= dt;
  if (w.timer <= 0) {
    // storms grow likelier as the nights wear on
    const weights = WEATHER_KINDS.map((k) => KINDS[k].weight * (k === 'storm' ? 1 + day * 0.15 : 1));
    let r = rng() * weights.reduce((a, b) => a + b, 0);
    let pick = 'clear';
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) { pick = WEATHER_KINDS[i]; break; }
    }
    w.kind = pick;
    w.level = 0;
    w.timer = rng.range(KINDS[pick].min, KINDS[pick].max);
  }
  w.level = Math.min(1, w.level + dt * 0.2);
  w.wind = 0.3 + Math.sin(performanceTime(w, dt) * 0.1) * 0.2 + (w.kind === 'storm' ? 0.8 : 0);
  w.flash = Math.max(0, w.flash - dt * 2.5);
  if (w.kind === 'storm') {
    w.boltIn -= dt;
    if (w.boltIn <= 0) {
      w.flash = 1;
      w.boltIn = rng.range(4, 11);
      return 'thunder';
    }
  }
  return null;
}

function performanceTime(w, dt) {
  w._t = (w._t || 0) + dt;
  return w._t;
}

export const weatherChill = (w) => KINDS[w.kind].chill * w.level;
export const weatherWetness = (w) => KINDS[w.kind].wet * w.level;
export const weatherFog = (w) => KINDS[w.kind].fog * w.level;
