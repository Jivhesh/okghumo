import { buildSystemPrompt } from './_assistantPrompt.js';

const VALID_STATUSES = new Set(['answered', 'open', 'needs_owner', 'done']);

function getKolkataHHMM() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  return `${hour}:${minute}`;
}

function isOfficeOpen(operator, demoHours) {
  if (demoHours === 'in') return true;
  if (demoHours === 'out') return false;
  const now = getKolkataHHMM();
  const open = String(operator.office_open).slice(0, 5);
  const close = String(operator.office_close).slice(0, 5);
  return now >= open && now < close;
}

function stripCodeFences(text) {
  return String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function safeParseModelJson(rawText) {
  try {
    const parsed = JSON.parse(stripCodeFences(rawText));
    if (parsed && typeof parsed === 'object' && typeof parsed.reply === 'string') {
      return parsed;
    }
  } catch {
    // Fall through to graceful fallback
  }
  return null;
}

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

async function callGeminiWithRetry({ systemPrompt, history, message }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [];
  if (Array.isArray(history)) {
    for (const item of history.slice(-10)) {
      if (!item || typeof item.content !== 'string') continue;
      contents.push({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.content }],
      });
    }
  }
  contents.push({ role: 'user', parts: [{ text: message }] });

  const payload = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      temperature: 0.3,
      responseMimeType: 'application/json',
    },
  };

  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8500),
    });

    if (res.status === 429 && attempt === 0) {
      await new Promise((r) => setTimeout(r, 600));
      continue;
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini error (${res.status}): ${errText}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    return text;
  }

  throw new Error('Gemini rate limited after retry');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    customerId = 'aarav',
    message,
    history = [],
    source = 'chat',
    demoHours = null,
    language = 'English',
  } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ reply: 'Please enter a message so I can help.', needs_owner: false });
  }

  try {
    const today = new Date().toISOString().slice(0, 10);
    const weekOut = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    const [operators, activities, slots, customers] = await Promise.all([
      supabaseFetch('operator?id=eq.1&limit=1'),
      supabaseFetch('activities?order=id.asc'),
      supabaseFetch(`slots?slot_date=gte.${today}&slot_date=lte.${weekOut}&order=slot_date.asc,start_time.asc`),
      supabaseFetch(`customers?id=eq.${encodeURIComponent(customerId)}&limit=1`),
    ]);

    const operator = operators?.[0];
    if (!operator) {
      return res.status(200).json({
        reply: 'Sorry, our activity details are being updated right now. Please try again shortly.',
        needs_owner: false,
      });
    }

    let customer = customers?.[0];
    if (!customer) {
      const created = await supabaseFetch('customers', {
        method: 'POST',
        prefer: 'return=representation',
        body: { id: customerId, name: customerId, preferences: {} },
      });
      customer = created?.[0] || { id: customerId, name: customerId, preferences: {} };
    }

    const isOpen = isOfficeOpen(operator, demoHours);
    const basePrompt = buildSystemPrompt({
      operator,
      activities: activities || [],
      slots: slots || [],
      preferences: customer.preferences || {},
      isOpen,
    });
    const systemPrompt =
      language && language !== 'English'
        ? `${basePrompt}\n\nIMPORTANT: Respond to the customer in ${language}.`
        : basePrompt;

    let rawModelText = '';
    try {
      rawModelText = await callGeminiWithRetry({ systemPrompt, history, message });
    } catch (geminiErr) {
      console.error('Gemini fallback triggered:', geminiErr?.message || geminiErr);
    }
    const parsed = safeParseModelJson(rawModelText);

    const lowerMsg = message.toLowerCase();
    const isHinglish = language && language.toLowerCase() === 'hinglish';
    const activityNames = (activities || []).map((a) => `${a.name} (₹${a.price_inr})`).join(', ');
    const openSlots = (slots || []).filter((s) => s.capacity - s.booked > 0).slice(0, 4);
    const slotSummary = openSlots
      .map((s) => `${s.slot_date} at ${String(s.start_time).slice(0, 5)} (${s.capacity - s.booked} left)`)
      .join(', ');

    const defaultReplies = isHinglish
      ? [
          `Arre namaste! ${operator.name} (${operator.location}) mein aapka swagat hai 🌊. Hamare paas ${activityNames} hai. Kaunsa adventure ya time-slot dekhna hai?`,
          `Bolo dost! Rafting, Camping, Bungee ya Trekking — kis adventure ka slot check karein? [STICKER: ⛰️ READY FOR THRILL]`,
          `Haanji! Abhi open slots hain: ${slotSummary || 'checking live slots'}. Batao kitne log aa rahe ho?`,
        ]
      : [
          `Hey there! Welcome to ${operator.name} in ${operator.location}. We offer ${activityNames}. Which adventure or time-slot would you like to check?`,
          `Gotcha! Tell me which adventure (Rafting, Camping, Bungee, or Trekking) and day you're eyeing, and I'll check live spots! [STICKER: ⛰️ ADVENTURE TIME]`,
          `Our next open slots are: ${slotSummary || 'updating live'}. Want me to lock one in for you?`,
        ];

    let fallbackReply = defaultReplies[(Array.isArray(history) ? history.length : 0) % defaultReplies.length];

    const ageMatch = lowerMsg.match(/\b(\d{1,2})\s*(?:year|yr|yrs|years)\s*(?:old)?\b/);
    const mentionedAge = ageMatch ? Number(ageMatch[1]) : null;
    const matchedActivity = (activities || []).find((a) =>
      lowerMsg.includes(a.name.toLowerCase()) ||
      (a.id && lowerMsg.includes(a.id.toLowerCase())) ||
      (lowerMsg.includes('rafting') && a.name.toLowerCase().includes('rafting')) ||
      (lowerMsg.includes('bungee') && a.name.toLowerCase().includes('bungee')) ||
      (lowerMsg.includes('camping') && a.name.toLowerCase().includes('camping')) ||
      (lowerMsg.includes('trek') && a.name.toLowerCase().includes('trek'))
    );

    if (mentionedAge !== null && matchedActivity && matchedActivity.min_age && mentionedAge < matchedActivity.min_age) {
      const altActivities = (activities || [])
        .filter((a) => !a.min_age || mentionedAge >= a.min_age)
        .slice(0, 2)
        .map((a) => `${a.name} (₹${a.price_inr}, min age ${a.min_age || 'all ages'})`)
        .join(' or ');
      fallbackReply = isHinglish
        ? `Thank you for asking! Safety rules ke hisaab se ${matchedActivity.name} ke liye minimum age ${matchedActivity.min_age} years hai, isliye ${mentionedAge} saal ke bacche ke liye yeh allow nahi hai. Lekin aap ${altActivities || 'Riverside Camping'} try kar sakte hain! Kaunsa slot check karein?`
        : `Thanks for checking! For safety, ${matchedActivity.name} has a strict minimum age of ${matchedActivity.min_age} years, so a ${mentionedAge}-year-old can't join that one. However, they'd be welcome for ${altActivities || 'Riverside Camping'}! Would you like to check slots for that instead?`;
    } else if (/\b(sad|upset|bored|depressed|happy|cheer)\b/.test(lowerMsg)) {
      fallbackReply = isHinglish
        ? `Arre yaar, tension mat lo! Ekdum mast Rafting ya Bungee try karo — saara stress paani mein beh jayega 😂. Bolo, kaunsa slot book karein?`
        : `Aww, don't be sad! Nothing fixes a bad mood faster than screaming on a zipline or splashing in the rapids 😂. Want me to check our next open slot for you?`;
    } else if (/\b(schedule|tomorrow|kal|slot|time|available|2pm|2 pm|book|ticket)\b/.test(lowerMsg)) {
      fallbackReply = isHinglish
        ? `Bilkul bidu! Hamare next open slots hain: ${slotSummary || 'abhi slots update ho rahe hain'}. Kaunsa activity aur kitne log ke liye book karna hai?`
        : `Here are our next open slots: ${slotSummary || 'updating shortly'}. Which activity and group size would you like to book?`;
    } else if (/\b(mom|mother|dad|parent|parents|anxious|worried)\b/.test(lowerMsg)) {
      fallbackReply = isHinglish
        ? `Parents ko tension ho rahi hai? Unhe hamara live Mom Mode tracker (/mom-mode) bhej do — har checkpoint pe live update milega! [STICKER: 🫶 MAA'S BLESSINGS]`
        : `Send your parents our live Mom Mode tracker (/mom-mode) — it updates as you check in, get gear-checked, and finish safely! [STICKER: 🫶 MAA'S BLESSINGS]`;
    } else if (/\b(sticker|meme|joke|funny|laugh)\b/.test(lowerMsg)) {
      fallbackReply = `Rafting Guide: "Paddle forward!" Me: *accidentally paddles into another dimension* 😂 [STICKER: 🫡 SAFE & SOUND] — Want to check our open slots or open Mom Mode (/mom-mode)?`;
    }

    let reply = parsed?.reply || fallbackReply;
    let wantsHuman = Boolean(parsed?.wants_human);
    const enquiryMeta = parsed?.enquiry && typeof parsed.enquiry === 'object' ? parsed.enquiry : {};
    let status = VALID_STATUSES.has(enquiryMeta.status) ? enquiryMeta.status : 'answered';
    let needsOwner = status === 'needs_owner';
    let handoffReason = needsOwner ? 'No direct alternative available' : null;

    if (wantsHuman) {
      const openHHMM = String(operator.office_open).slice(0, 5);
      reply = isOpen
        ? `Of course — I've noted your request, and the owner will reply shortly (usually within ${operator.typical_reply_minutes} minutes).`
        : `Our office is closed right now, so I've noted your request and the owner will reply when the office opens at ${openHHMM}.`;
      needsOwner = true;
      status = 'needs_owner';
      handoffReason = 'Customer requested to speak with a person';
    } else if (!isOpen && parsed?.book_slot && typeof parsed.book_slot === 'object') {
      const slotId = Number(parsed.book_slot.slot_id);
      const groupSize = Math.max(1, Math.floor(Number(parsed.book_slot.group_size) || 1));
      const targetSlot = (slots || []).find((s) => Number(s.id) === slotId);

      if (targetSlot && targetSlot.capacity - targetSlot.booked >= groupSize) {
        await supabaseFetch(`slots?id=eq.${encodeURIComponent(targetSlot.id)}`, {
          method: 'PATCH',
          body: { booked: targetSlot.booked + groupSize },
        });
        status = 'done';
        needsOwner = false;
        handoffReason = null;
      } else {
        reply =
          'Sorry, that time-slot no longer has enough spots available. Please pick another open slot from our schedule and I can book it for you!';
        status = 'answered';
        needsOwner = false;
      }
    }

    // Merge memory_update into customers.preferences
    const memoryUpdate =
      parsed?.memory_update && typeof parsed.memory_update === 'object' && !Array.isArray(parsed.memory_update)
        ? parsed.memory_update
        : null;

    if (memoryUpdate && Object.keys(memoryUpdate).length > 0) {
      const mergedPreferences = { ...(customer.preferences || {}), ...memoryUpdate };
      await supabaseFetch(`customers?id=eq.${encodeURIComponent(customerId)}`, {
        method: 'PATCH',
        body: { preferences: mergedPreferences },
      });
    }

    // Upsert ONE enquiry per customer conversation (no duplicates)
    const existingEnquiries = await supabaseFetch(
      `enquiries?customer_id=eq.${encodeURIComponent(customerId)}&limit=1`
    );
    const existingEnquiry = existingEnquiries?.[0];
    const enquiryPayload = {
      customer_id: customerId,
      source: source === 'missed_call' ? 'missed_call' : 'chat',
      asked: enquiryMeta.asked ?? message.slice(0, 200),
      promised: enquiryMeta.promised ?? null,
      alternative_offered: enquiryMeta.alternative_offered ?? null,
      status,
      needs_owner: needsOwner,
      handoff_reason: handoffReason,
    };

    let enquiryId;
    if (existingEnquiry) {
      await supabaseFetch(`enquiries?id=eq.${existingEnquiry.id}`, {
        method: 'PATCH',
        body: enquiryPayload,
      });
      enquiryId = existingEnquiry.id;
    } else {
      const inserted = await supabaseFetch('enquiries', {
        method: 'POST',
        prefer: 'return=representation',
        body: enquiryPayload,
      });
      enquiryId = inserted?.[0]?.id;
    }

    // Save both user and assistant messages
    if (enquiryId) {
      await supabaseFetch('messages', {
        method: 'POST',
        body: [
          { enquiry_id: enquiryId, role: 'user', content: message },
          { enquiry_id: enquiryId, role: 'assistant', content: reply },
        ],
      });
    }

    return res.status(200).json({ reply, needs_owner: needsOwner });
  } catch (err) {
    console.error('api/chat error:', err);
    return res.status(200).json({
      reply: 'Sorry, I ran into a quick hiccup. Please try again in a moment!',
      needs_owner: false,
    });
  }
}
