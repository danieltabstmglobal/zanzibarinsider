// Meldungen aus dem Fumba Town Radio (news.php), gekürzt auf Sansibar und Afrika, in der Sprache der Seite.
// Dieselbe Recherche wie im Radio, hier nur als Text mit Quellen. 5 Minuten zwischengespeichert.
const RADIO = 'https://fumbatownradio.app';
const KEEP = new Set(['zanzibar', 'africa']);

module.exports = async (req, res) => {
  try {
    const lang = ['de', 'en', 'ru', 'it'].includes(req.query && req.query.lang) ? req.query.lang : 'en';
    const r = await fetch(RADIO + '/news.php', { headers: { 'User-Agent': 'zanzibarinsider-news' } });
    if (!r.ok) throw new Error('news.php ' + r.status);
    const d = await r.json();
    const stories = (d.stories || []).filter(s => KEEP.has(s.cat)).map(s => {
      const t = (s.tr && s.tr[lang]) || { title: s.title, text: s.text };
      return {
        id: s.id, cat: s.cat, time: s.time || s.aired, title: t.title || s.title, text: t.text || s.text,
        sources: (s.sources || []).filter(x => /^https:\/\//.test(x.url)).slice(0, 3).map(x => ({ name: x.name, url: x.url }))
      };
    });
    const b = (d.bulletins || []).find(x => x.audio && /^News/i.test(x.title)) || (d.bulletins || []).find(x => x.audio);
    const bulletin = b ? { title: b.title, time: b.aired, audio: RADIO + b.audio, lang: b.lang } : null;
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=1800');
    return res.status(200).json({ updated: d.updated, stories, bulletin });
  } catch (e) {
    console.error('news failed', e && e.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ ok: false });
  }
};
