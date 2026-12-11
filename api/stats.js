const { kv, kvPipeline, setCors, todayStr, checkPassword, isConfigured } = require('./_lib');

// Reads every day recorded under one dates set, e.g. ('visit:dates', 'day')
// for the classic site or ('vip:dates', 'vip:day') for the VIP carte.
async function readDays(datesKey, dayPrefix) {
  const dates = ((await kv('SMEMBERS', datesKey)) || []).sort();
  const days = {};
  if (dates.length === 0) return { days, start: null };

  const results = await kvPipeline(dates.map((d) => ['HGETALL', `${dayPrefix}:${d}`]));
  dates.forEach((date, i) => {
    const flat = (results[i] && results[i].result) || [];
    const day = { s: {}, p: {}, l: {} };
    for (let j = 0; j < flat.length; j += 2) {
      const field = flat[j];
      const value = parseInt(flat[j + 1], 10) || 0;
      const dot = field.indexOf('.');
      if (dot === -1) continue;
      const cat = field.slice(0, dot);
      const sub = field.slice(dot + 1);
      if (day[cat]) day[cat][sub] = value;
    }
    days[date] = day;
  });
  return { days, start: dates[0] };
}

// Returns raw per-day counters for the classic site (days) and, apart, for
// the VIP carte (vipDays); the admin dashboard does all the aggregation
// (windows, chart buckets, comparisons) client-side from this.
module.exports = async (req, res) => {
  setCors(res, 'GET');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!checkPassword(req)) return res.status(401).json({ error: 'Unauthorized' });

  const today = todayStr();

  if (!isConfigured) {
    return res.status(200).json({ days: {}, start: today, vipDays: {}, vipStart: today, today, configured: false });
  }

  try {
    const [classic, vip] = await Promise.all([
      readDays('visit:dates', 'day'),
      readDays('vip:dates', 'vip:day'),
    ]);
    res.status(200).json({
      days: classic.days,
      start: classic.start || today,
      vipDays: vip.days,
      vipStart: vip.start || today,
      today,
      configured: true,
    });
  } catch (err) {
    res.status(500).json({ error: 'Stats error', detail: String((err && err.message) || err) });
  }
};
