function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
  return { url, key, configured: Boolean(url && key) };
}

function cleanText(val, maxLen) {
  return String(val || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function buildAuthHeaders(key, extra = {}) {
  const headers = { apikey: key, ...extra };
  if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

module.exports = async function handler(req, res) {
  const { url, key, configured } = getSupabaseConfig();

  if (req.method === 'GET') {
    if (!configured) {
      return res.status(200).json({ configured: false, items: [] });
    }
    try {
      const endpoint = `${url}/rest/v1/witcut_salon?select=id,author,note,template,image_url,created_at&approved=eq.true&order=created_at.desc&limit=36`;
      const upstream = await fetch(endpoint, {
        headers: buildAuthHeaders(key)
      });
      if (!upstream.ok) {
        const errText = await upstream.text().catch(() => '');
        return res.status(200).json({ configured: true, items: [], error: `Query failed (${upstream.status})`, detail: errText.slice(0, 120) });
      }
      const rows = await upstream.json();
      return res.status(200).json({ configured: true, items: Array.isArray(rows) ? rows : [] });
    } catch (err) {
      return res.status(200).json({ configured: true, items: [] });
    }
  }

  if (req.method === 'POST') {
    try {
      const { author, note, template, includePhoto, imageDataUrl } = req.body || {};
      const cleanNote = cleanText(note, 140);
      const cleanAuthor = cleanText(author, 24) || 'Anonyme';
      const cleanTemplate = cleanText(template, 32) || 'Atelier';

      if (!cleanNote && !includePhoto) {
        return res.status(400).json({ error: 'Empty submission' });
      }

      if (!configured) {
        return res.status(200).json({ ok: true, configured: false, localOnly: true });
      }

      let imageUrl = null;
      if (includePhoto && typeof imageDataUrl === 'string' && imageDataUrl.startsWith('data:image/')) {
        const match = imageDataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i);
        if (match) {
          const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
          const buf = Buffer.from(match[2], 'base64');
          if (buf.length > 0 && buf.length <= 350 * 1024) {
            const fileName = `salon-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            const uploadEndpoint = `${url}/storage/v1/object/salon/${fileName}`;
            const upRes = await fetch(uploadEndpoint, {
              method: 'POST',
              headers: buildAuthHeaders(key, {
                'Content-Type': `image/${ext === 'jpg' ? 'jpeg' : ext}`,
                'x-upsert': 'false'
              }),
              body: buf
            });
            if (upRes.ok) {
              imageUrl = `${url}/storage/v1/object/public/salon/${fileName}`;
            }
          }
        }
      }

      const insertRes = await fetch(`${url}/rest/v1/witcut_salon`, {
        method: 'POST',
        headers: buildAuthHeaders(key, {
          'Content-Type': 'application/json',
          Prefer: 'return=representation'
        }),
        body: JSON.stringify({
          author: cleanAuthor,
          note: cleanNote,
          template: cleanTemplate,
          image_url: imageUrl,
          approved: true
        })
      });

      if (!insertRes.ok) {
        return res.status(502).json({ error: 'Failed to save entry' });
      }
      const inserted = await insertRes.json();
      return res.status(200).json({ ok: true, configured: true, item: Array.isArray(inserted) ? inserted[0] : inserted });
    } catch (err) {
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
};
