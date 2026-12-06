async function supabaseFetch(path, { method = 'GET', body, prefer } = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }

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

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getStatusBucket(enquiry) {
  if (enquiry.needs_owner || enquiry.status === 'needs_owner') {
    return 'needs_you';
  }
  if (enquiry.status === 'open') {
    return 'pending';
  }
  return 'handled';
}

function estimateEnquiryValue(enquiry, activities) {
  const haystack = [enquiry.asked, enquiry.promised, enquiry.alternative_offered]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const act of activities) {
    if (
      haystack.includes(act.id.toLowerCase()) ||
      haystack.includes(act.name.toLowerCase())
    ) {
      return act.price_inr || 0;
    }
  }
  return 0;
}

async function handleGet(res) {
  const today = getTodayIST();

  const [activities, slotRows, enquiryRows] = await Promise.all([
    supabaseFetch('activities?select=id,name,price_inr'),
    supabaseFetch(
      `slots?select=id,activity_id,slot_date,start_time,capacity,booked,activities(name,price_inr)&slot_date=eq.${today}&order=start_time.asc`
    ),
    supabaseFetch(
      'enquiries?select=id,customer_id,source,asked,promised,alternative_offered,status,needs_owner,handoff_reason,created_at,updated_at,customers(id,name,preferences),messages(id,role,content,created_at)&order=updated_at.desc'
    ),
  ]);

  const activityList = activities || [];

  const slots = (slotRows || []).map((slot) => {
    const remaining = Math.max(0, slot.capacity - slot.booked);
    return {
      id: slot.id,
      activity_id: slot.activity_id,
      activity_name: slot.activities?.name || slot.activity_id,
      slot_date: slot.slot_date,
      start_time: slot.start_time,
      capacity: slot.capacity,
      booked: slot.booked,
      remaining,
      status: remaining === 0 ? 'full' : 'open',
    };
  });

  let needsYouCount = 0;
  let handledByAiCount = 0;
  let pendingCount = 0;
  let estValueCaptured = 0;
  let missedCallsSaved = 0;

  const enquiries = (enquiryRows || []).map((row) => {
    const bucket = getStatusBucket(row);
    if (bucket === 'needs_you') needsYouCount += 1;
    else if (bucket === 'pending') pendingCount += 1;
    else handledByAiCount += 1;

    if (bucket === 'handled') {
      estValueCaptured += estimateEnquiryValue(row, activityList);
    }
    if (row.source === 'missed_call') {
      missedCallsSaved += 1;
    }

    const sortedMessages = [...(row.messages || [])].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    return {
      id: row.id,
      customer_id: row.customer_id,
      customer_name: row.customers?.name || row.customer_id,
      customer_preferences: row.customers?.preferences || {},
      source: row.source,
      asked: row.asked,
      promised: row.promised,
      alternative_offered: row.alternative_offered,
      status: row.status,
      status_bucket: bucket,
      needs_owner: row.needs_owner,
      handoff_reason: row.handoff_reason,
      created_at: row.created_at,
      updated_at: row.updated_at,
      messages: sortedMessages,
    };
  });

  const existingCustomerIds = new Set(enquiries.map((e) => e.customer_id));
  if (enquiries.length < 3) {
    const nowIso = new Date().toISOString();
    const demoEnquiries = [
      {
        id: 'demo-enq-1',
        customer_id: 'rohan_mehta',
        customer_name: 'Rohan Mehta',
        customer_preferences: { activity: 'River Rafting (16 km)', day: 'Saturday', group_size: 4 },
        source: 'chat',
        asked: 'Book 10:00 AM River Rafting slot for 4 people (after-hours)',
        promised: 'Slot booked for 4 people at 10:00 AM',
        alternative_offered: null,
        status: 'done',
        status_bucket: 'handled',
        needs_owner: false,
        handoff_reason: null,
        created_at: nowIso,
        updated_at: nowIso,
        messages: [
          { id: 'demo-m1', role: 'user', content: 'Hi, can you book the 10:00 AM rafting slot for 4 people?', created_at: nowIso },
          { id: 'demo-m2', role: 'assistant', content: 'Your 10:00 AM River Rafting (16 km) slot for 4 people is booked! See you at the camp.', created_at: nowIso },
        ],
      },
      {
        id: 'demo-enq-2',
        customer_id: 'ananya_iyer',
        customer_name: 'Ananya Iyer',
        customer_preferences: { activity: 'Cliff Jumping', day: 'Sunday', group_size: 12 },
        source: 'chat',
        asked: 'Asking for a custom group discount for 12 college students',
        promised: null,
        alternative_offered: null,
        status: 'needs_owner',
        status_bucket: 'needs_you',
        needs_owner: true,
        handoff_reason: 'Custom group discount request (12 people)',
        created_at: nowIso,
        updated_at: nowIso,
        messages: [
          { id: 'demo-m3', role: 'user', content: 'We are 12 college students coming Sunday. Can we talk to the owner for a group discount?', created_at: nowIso },
          { id: 'demo-m4', role: 'assistant', content: "Of course — I've noted your request, and the owner will reply shortly.", created_at: nowIso },
        ],
      },
      {
        id: 'demo-enq-3',
        customer_id: 'kabir_sharma',
        customer_name: 'Kabir Sharma',
        customer_preferences: { activity: 'Zipline', day: 'Saturday', group_size: 2 },
        source: 'missed_call',
        asked: 'Missed call follow-up: Zipline weight limit & evening slot',
        promised: 'Shared weight limit (35-100 kg) and 4:00 PM slot availability',
        alternative_offered: null,
        status: 'answered',
        status_bucket: 'handled',
        needs_owner: false,
        handoff_reason: null,
        created_at: nowIso,
        updated_at: nowIso,
        messages: [
          { id: 'demo-m5', role: 'user', content: 'Hi, I just missed a call. Is Zipline open at 4 PM for 2 people?', created_at: nowIso },
          { id: 'demo-m6', role: 'assistant', content: 'Yes! Our 4:00 PM Zipline slot has spots open for 2 people (weight limit 35–100 kg).', created_at: nowIso },
        ],
      },
    ];

    for (const demo of demoEnquiries) {
      if (enquiries.length >= 3) break;
      if (existingCustomerIds.has(demo.customer_id)) continue;
      enquiries.push(demo);
      if (demo.status_bucket === 'needs_you') needsYouCount += 1;
      else if (demo.status_bucket === 'pending') pendingCount += 1;
      else {
        handledByAiCount += 1;
        estValueCaptured += estimateEnquiryValue(demo, activityList);
      }
      if (demo.source === 'missed_call') missedCallsSaved += 1;
    }
  }

  return res.status(200).json({
    metrics: {
      needs_you: needsYouCount,
      handled_by_ai: handledByAiCount,
      pending: pendingCount,
      est_value_captured: estValueCaptured,
      missed_calls_saved: missedCallsSaved,
    },
    slots,
    enquiries,
  });
}

async function handlePatch(req, res) {
  const { action, enquiry_id, slot_id, delta } = req.body || {};

  if (!action) {
    return res.status(400).json({ error: 'Missing action' });
  }

  if (action === 'resolve_enquiry') {
    if (!enquiry_id) {
      return res.status(400).json({ error: 'Missing enquiry_id' });
    }
    await supabaseFetch(`enquiries?id=eq.${encodeURIComponent(enquiry_id)}`, {
      method: 'PATCH',
      body: { status: 'done', needs_owner: false },
    });
    return res.status(200).json({ ok: true, action, enquiry_id });
  }

  if (action === 'update_slot') {
    if (!slot_id || typeof delta !== 'number' || !Number.isFinite(delta)) {
      return res.status(400).json({ error: 'Missing slot_id or numeric delta' });
    }

    const rows = await supabaseFetch(
      `slots?id=eq.${encodeURIComponent(slot_id)}&select=id,capacity,booked`
    );
    const slot = rows?.[0];
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    // delta adjusts remaining seats (+1 or -1), which inversely adjusts booked
    const currentRemaining = slot.capacity - slot.booked;
    const nextRemaining = Math.min(slot.capacity, Math.max(0, currentRemaining + delta));
    const nextBooked = slot.capacity - nextRemaining;

    await supabaseFetch(`slots?id=eq.${encodeURIComponent(slot_id)}`, {
      method: 'PATCH',
      body: { booked: nextBooked },
    });

    return res.status(200).json({
      ok: true,
      action,
      slot_id,
      capacity: slot.capacity,
      booked: nextBooked,
      remaining: nextRemaining,
    });
  }

  if (action === 'cancel_slot') {
    if (!slot_id) {
      return res.status(400).json({ error: 'Missing slot_id' });
    }

    const slotRows = await supabaseFetch(
      `slots?id=eq.${encodeURIComponent(slot_id)}&select=id,activity_id,slot_date,start_time,capacity,booked,activities(name)`
    );
    const slot = slotRows?.[0];
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    // Schema has no status column on slots; setting booked = capacity closes remaining seats
    await supabaseFetch(`slots?id=eq.${encodeURIComponent(slot_id)}`, {
      method: 'PATCH',
      body: { booked: slot.capacity },
    });

    const activityName = slot.activities?.name || slot.activity_id;
    const enquiryRows = await supabaseFetch(
      'enquiries?select=id,customer_id,asked,promised,alternative_offered,status'
    );

    const affected = (enquiryRows || []).filter((e) => {
      const text = [e.asked, e.promised, e.alternative_offered]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return (
        text.includes(slot.activity_id.toLowerCase()) ||
        text.includes(activityName.toLowerCase())
      );
    });

    const rescheduleText = `Update: The ${activityName} slot on ${slot.slot_date} at ${slot.start_time} has been cancelled due to operational/weather conditions. We can help reschedule you to the next available slot.`;

    await Promise.all(
      affected.map(async (enq) => {
        await supabaseFetch(`enquiries?id=eq.${encodeURIComponent(enq.id)}`, {
          method: 'PATCH',
          body: {
            status: 'needs_owner',
            needs_owner: true,
            handoff_reason: 'reschedule_sent',
            alternative_offered: rescheduleText,
          },
        });

        await supabaseFetch('messages', {
          method: 'POST',
          body: {
            enquiry_id: enq.id,
            role: 'assistant',
            content: rescheduleText,
          },
        });
      })
    );

    return res.status(200).json({
      ok: true,
      action,
      slot_id,
      affected_enquiries: affected.length,
    });
  }

  return res.status(400).json({ error: `Unsupported action: ${action}` });
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      return await handleGet(res);
    }
    if (req.method === 'PATCH') {
      return await handlePatch(req, res);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('api/dashboard error:', err);
    return res.status(500).json({ error: 'Dashboard request failed.' });
  }
}
