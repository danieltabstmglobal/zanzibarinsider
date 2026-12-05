// Wetter und Gezeiten für Sansibar, aus Open-Meteo (Wetter, Meer, Meeresspiegel-Modell).
// Wird 30 Minuten im Vercel-Cache gehalten. Gezeiten sind Modellwerte, nicht für die Navigation.
const TZ = 'Africa/Dar_es_Salaam';
const TOWN = { lat: -6.165, lon: 39.199 };          // Stone Town, Wetter
const COASTS = {
  west: { lat: -6.30, lon: 39.20 },                 // Fumba, Stone Town
  east: { lat: -6.27, lon: 39.56 }                  // Paje, Jambiani
};

async function j(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'zanzibarinsider-weather' } });
  if (!r.ok) throw new Error(url.split('?')[0] + ' ' + r.status);
  return r.json();
}

// Das Modell liegt rund eine halbe Stunde vor den harmonischen Vorhersagen für Sansibar
// (abgeglichen am 5.12.2026 mit tide-forecast.com, wie im Fumba Town Radio). Danach etwa ±10 Minuten genau.
const TIDE_OFFSET_MIN = 33;

// Hoch- und Niedrigwasser aus Stundenwerten: lokale Extrema, Zeitpunkt per Parabel verfeinert.
function tideEvents(times, levels) {
  const out = [];
  for (let i = 1; i < levels.length - 1; i++) {
    const a = levels[i - 1], b = levels[i], c = levels[i + 1];
    if (a == null || b == null || c == null) continue;
    const high = b > a && b >= c, low = b < a && b <= c;
    if (!high && !low) continue;
    const den = a - 2 * b + c;
    const off = den ? Math.max(-0.5, Math.min(0.5, 0.5 * (a - c) / den)) : 0;
    const level = b - 0.25 * (a - c) * off;
    const t = new Date(times[i] + ':00+03:00').getTime() + off * 3600e3 + TIDE_OFFSET_MIN * 60e3;
    const local = new Date(t + 3 * 3600e3).toISOString();
    out.push({ kind: high ? 'high' : 'low', date: local.slice(0, 10), time: local.slice(11, 16), level: Math.round(level * 100) / 100 });
  }
  return out;
}

module.exports = async (req, res) => {
  try {
    const f = await j('https://api.open-meteo.com/v1/forecast?latitude=' + TOWN.lat + '&longitude=' + TOWN.lon +
      '&timezone=' + TZ + '&forecast_days=7' +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max,sunrise,sunset');
    const marine = {};
    for (const k of Object.keys(COASTS)) {
      const c = COASTS[k];
      marine[k] = await j('https://marine-api.open-meteo.com/v1/marine?latitude=' + c.lat + '&longitude=' + c.lon +
        '&timezone=' + TZ + '&forecast_days=7&cell_selection=sea' +
        '&current=sea_surface_temperature&daily=wave_height_max&hourly=sea_level_height_msl');
    }
    const d = f.daily;
    const days = d.time.map((t, i) => ({
      date: t, code: d.weather_code[i], tmax: d.temperature_2m_max[i], tmin: d.temperature_2m_min[i],
      rainProb: d.precipitation_probability_max[i], rain: d.precipitation_sum[i],
      wind: d.wind_speed_10m_max[i], windDir: d.wind_direction_10m_dominant[i], uv: d.uv_index_max[i],
      sunrise: (d.sunrise[i] || '').slice(11), sunset: (d.sunset[i] || '').slice(11),
      waves: marine.west.daily && marine.west.daily.wave_height_max ? marine.west.daily.wave_height_max[i] : null,
      wavesEast: marine.east.daily && marine.east.daily.wave_height_max ? marine.east.daily.wave_height_max[i] : null
    }));
    const tides = {};
    for (const k of Object.keys(COASTS)) {
      const h = marine[k].hourly || {};
      tides[k] = h.time ? tideEvents(h.time, h.sea_level_height_msl) : [];
    }
    const cur = f.current || {};
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json({
      updated: cur.time,
      current: {
        temp: cur.temperature_2m, feels: cur.apparent_temperature, humidity: cur.relative_humidity_2m,
        code: cur.weather_code, wind: cur.wind_speed_10m, windDir: cur.wind_direction_10m,
        sea: marine.west.current ? marine.west.current.sea_surface_temperature : null
      },
      days, tides
    });
  } catch (e) {
    console.error('weather failed', e && e.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ ok: false });
  }
};
