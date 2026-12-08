function getSupabaseConfig(env) {
  const url = (env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || '';
  return { url, key, configured: Boolean(url && key) };
}

function cleanText(val, maxLen) {
  return String(val || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function buildAuthHeaders(key, extra = {}) {
  const headers = { apikey: key, ...extra };
  if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export async function onRequestGet(context) {
  const { url, key, configured } = getSupabaseConfig(context.env || {});
  if (!configured) {
    return new Response(JSON.stringify({ configured: false, items: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  try {
    const endpoint = `${url}/rest/v1/witcut_salon?select=id,author,note,template,image_url,created_at&approved=eq.true&order=created_at.desc&limit=36`;
    const upstream = await fetch(endpoint, {
      headers: buildAuthHeaders(key)
    });
    if (!upstream.ok) {
      return new Response(JSON.stringify({ configured: true, items: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const rows = await upstream.json();
    return new Response(JSON.stringify({ configured: true, items: Array.isArray(rows) ? rows : [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ configured: true, items: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function onRequestPost(context) {
  const { url, key, configured } = getSupabaseConfig(context.env || {});
  try {
    const { author, note, template, includePhoto, imageDataUrl } = await context.request.json();
    const cleanNote = cleanText(note, 140);
    const cleanAuthor = cleanText(author, 24) || 'Anonyme';
    const cleanTemplate = cleanText(template, 32) || 'Atelier';

    if (!cleanNote && !includePhoto) {
      return new Response(JSON.stringify({ error: 'Empty submission' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (!configured) {
      return new Response(JSON.stringify({ ok: true, configured: false, localOnly: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let imageUrl = null;
    if (includePhoto && typeof imageDataUrl === 'string' && imageDataUrl.startsWith('data:image/')) {
      const match = imageDataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i);
      if (match) {
        const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
        const bytes = base64ToUint8Array(match[2]);
        if (bytes.length > 0 && bytes.length <= 350 * 1024) {
          const fileName = `salon-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
          const uploadEndpoint = `${url}/storage/v1/object/salon/${fileName}`;
          const upRes = await fetch(uploadEndpoint, {
            method: 'POST',
            headers: buildAuthHeaders(key, {
              'Content-Type': `image/${ext === 'jpg' ? 'jpeg' : ext}`,
              'x-upsert': 'false'
            }),
            body: bytes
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
      return new Response(JSON.stringify({ error: 'Failed to save entry' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const inserted = await insertRes.json();
    return new Response(JSON.stringify({ ok: true, configured: true, item: Array.isArray(inserted) ? inserted[0] : inserted }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
