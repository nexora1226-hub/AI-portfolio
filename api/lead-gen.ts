import { createClient } from '@supabase/supabase-js';

export const config = {
  runtime: 'nodejs',
};

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Supabase server credentials are not configured.');
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return Response.json(
        { ok: false, error: 'Authentication required. Please sign in to run the Lead Generation demo.' },
        { status: 401 }
      );
    }

    const token = authHeader.slice(7).trim();
    const supabaseAdmin = getSupabaseAdmin();
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      return Response.json(
        { ok: false, error: 'Invalid or expired session. Please sign in again.' },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('is_blocked')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return Response.json({ ok: false, error: 'Failed to load user profile.' }, { status: 403 });
    }

    if (profile.is_blocked) {
      return Response.json(
        { ok: false, error: 'Your account has been suspended by an administrator.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const keyword = String(body?.keyword ?? '').trim();
    const location = String(body?.location ?? '').trim();
    const maxResultsRaw = Number(body?.maxResults ?? 20);
    const maxResults = Number.isFinite(maxResultsRaw)
      ? Math.max(1, Math.min(50, Math.round(maxResultsRaw)))
      : 20;
    const minRatingRaw = Number(body?.minRating ?? 0);
    const minRating = Number.isFinite(minRatingRaw)
      ? Math.max(0, Math.min(5, minRatingRaw))
      : 0;
    const enrichContacts = body?.enrichContacts !== false;
    const skipClosedPlaces = body?.skipClosedPlaces !== false;

    if (!keyword || !location) {
      return Response.json(
        { ok: false, error: 'Both Target Niche / Keyword and Location are required.' },
        { status: 400 }
      );
    }

    const webhookUrl =
      process.env.N8N_LEAD_GEN_WEBHOOK_URL ||
      'https://ethan004.app.n8n.cloud/webhook/ai-portfolio-lead-gen';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000);

    try {
      const n8nResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword,
          location,
          maxResults,
          minRating,
          enrichContacts,
          skipClosedPlaces,
          requestedBy: user.email || user.id,
        }),
        signal: controller.signal,
      });

      const rawText = await n8nResponse.text();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { raw: rawText };
      }

      if (!n8nResponse.ok) {
        return Response.json(
          {
            ok: false,
            error:
              (typeof parsed?.error === 'string' && parsed.error) ||
              (typeof parsed?.message === 'string' && parsed.message) ||
              `Lead generation workflow returned HTTP ${n8nResponse.status}.`,
            details: parsed,
          },
          { status: n8nResponse.status >= 400 && n8nResponse.status < 600 ? n8nResponse.status : 502 }
        );
      }

      return Response.json(parsed, { status: 200 });
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Lead generation timed out waiting for Apify & n8n (120s limit).'
        : err instanceof Error
          ? err.message
          : 'Internal server error';
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
