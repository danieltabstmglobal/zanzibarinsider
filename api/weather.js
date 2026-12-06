// Wetter und Gezeiten für die Seite. Quelle: das Fumba Town Radio (weather.php, dieselben Daten wie in der Radio-App).
// Der Browser fragt nur diese Adresse ab, kein Besucher spricht mit einem Drittanbieter.
// Zusätzlich, soweit verfügbar: Vorhersage für 7 Tage von Open-Meteo (Abruf vom Server, 3 Stunden zwischengespeichert).
const RADIO = 'https://fumbatownradio.app';
const WEEK = 'https://api.open-meteo.com/v1/forecast?latitude=-6.22&longitude=39.28&timezone=Africa%2FDar_es_Salaam&forecast_days=7' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max';

async function getJson(url, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'zanzibarinsider-weather' } });
    if (!r.ok) throw new Error(url.split('?')[0] + ' ' + r.status);
    return await r.json();
  } finally { clearTimeout(timer); }
}

module.exports = async (req, res) => {
  try {
    const radio = await getJson(RADIO + '/weather.php', 8000);
    let week = null;
    try {
      const d = (await getJson(WEEK, 4000)).daily;
      week = d.time.map((t, i) => ({
        date: t, code: d.weather_code[i], tmax: d.temperature_2m_max[i], tmin: d.temperature_2m_min[i],
        rainProb: d.precipitation_probability_max[i], wind: d.wind_speed_10m_max[i],
        windDir: d.wind_direction_10m_dominant[i], uv: d.uv_index_max[i]
      }));
    } catch (e) { console.error('week failed', e && e.message); }
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
    return res.status(200).json({ forecast: radio.forecast, marine: radio.marine, tide: radio.tide, week });
  } catch (e) {
    console.error('weather failed', e && e.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ ok: false });
  }
};
