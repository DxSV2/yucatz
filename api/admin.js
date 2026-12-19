const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export default async function handler(req, res) {
  const key = req.headers['x-admin-key'] || (req.body && req.body.key);
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Wrong admin key' });
  }
  if (!URL_ || !TOKEN) return res.status(500).json({ error: 'Storage is not configured yet' });
  if (req.body && req.body.action === 'delete' && req.body.wallet) {
    const dr = await fetch(URL_, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(['HDEL', 'yucatz:whitelist', String(req.body.wallet).toLowerCase()]),
    });
    const dj = await dr.json();
    if (!dr.ok) return res.status(500).json({ error: dj.error || 'Storage error' });
    return res.status(200).json({ ok: true, deleted: dj.result });
  }
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['HVALS', 'yucatz:whitelist']),
  });
  const j = await r.json();
  if (!r.ok) return res.status(500).json({ error: j.error || 'Storage error' });
  const list = (j.result || []).map((v) => JSON.parse(v)).sort((a, b) => a.time.localeCompare(b.time));
  return res.status(200).json({ count: list.length, list });
}
