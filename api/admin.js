const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export default async function handler(req, res) {
  const key = req.headers['x-admin-key'] || (req.body && req.body.key);
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Wrong admin key' });
  }
  if (!URL_ || !TOKEN) return res.status(500).json({ error: 'Storage is not configured yet' });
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
