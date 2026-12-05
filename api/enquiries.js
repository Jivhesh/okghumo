async function supabaseFetch(path, { method = 'GET', body, prefer } = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  };
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase ${method} ${path} failed (${res.status}): ${errText}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await supabaseFetch(
        'enquiries?select=id,customer_id,source,asked,promised,alternative_offered,status,needs_owner,handoff_reason,created_at,updated_at,customers(name)&order=updated_at.desc'
      );
      const enquiries = (rows || []).map((row) => ({
        ...row,
        customer_name: row.customers?.name || row.customer_id,
      }));
      return res.status(200).json({ enquiries });
    }

    if (req.method === 'POST') {
      const { id } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Missing enquiry id' });
      }
      await supabaseFetch(`enquiries?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { status: 'done', needs_owner: false },
      });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('api/enquiries error:', err);
    return res.status(500).json({ error: 'Could not load enquiries right now.' });
  }
}
