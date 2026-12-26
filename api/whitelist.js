const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(command) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Storage error');
  return j.result;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!URL_ || !TOKEN) return res.status(500).json({ error: 'Storage is not configured yet' });
  const { wallet, x, quests } = req.body || {};
  if (!/^0x[a-fA-F0-9]{40}$/.test(wallet || '')) return res.status(400).json({ error: 'Invalid wallet address' });
  if (!/^[A-Za-z0-9_]{1,15}$/.test((x || '').replace(/^@/, ''))) return res.status(400).json({ error: 'Invalid X username' });
  const allowedQuests = new Set([
    'Follow @YucatzOrigins',
    'Like the whitelist post',
    'Repost the whitelist post',
    'Comment on the whitelist post',
  ]);
  const entry = {
    wallet: wallet.toLowerCase(),
    x: x.replace(/^@/, ''),
    quests: Array.isArray(quests) ? [...new Set(quests.filter((q) => allowedQuests.has(q)))] : [],
    time: new Date().toISOString(),
  };
  if (entry.quests.length < 4) return res.status(400).json({ error: 'Complete all 4 X quests first' });
  try {
    const all = await redis(['HVALS', 'yucatz:whitelist']);
    const xTaken = (all || []).some((v) => { try { return JSON.parse(v).x.toLowerCase() === entry.x.toLowerCase(); } catch { return false; } });
    if (xTaken) return res.status(409).json({ error: 'This X username is already registered' });
    const added = await redis(['HSETNX', 'yucatz:whitelist', entry.wallet, JSON.stringify(entry)]);
    if (!added) return res.status(409).json({ error: 'This wallet is already registered' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
