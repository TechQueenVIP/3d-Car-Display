import { buildReference, validateInquiry } from './_lib/inquiry';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

function parseBody(body: unknown): unknown {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const result = validateInquiry(parseBody(req.body));
  if (!result.ok) {
    return res.status(400).json({ ok: false, error: result.error, fields: result.fields });
  }

  const reference = buildReference();
  if (result.value.honeypot) {
    return res.status(201).json({ ok: true, reference, persisted: false });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  let persisted = false;

  if (supabaseUrl && supabaseKey) {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/inquiries`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          reference,
          created_at: new Date().toISOString(),
          ...result.value.data,
        }),
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        console.error('Supabase insert failed', response.status, detail.slice(0, 300));
        return res.status(502).json({ ok: false, error: 'We could not save your request. Please try again.' });
      }
      persisted = true;
    } catch (error) {
      console.error('Supabase request failed', error);
      return res.status(502).json({ ok: false, error: 'We could not save your request. Please try again.' });
    }
  } else {
    console.warn('Inquiry accepted but not persisted: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  }

  return res.status(201).json({ ok: true, reference, persisted });
}
