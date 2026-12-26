import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare const process: { env: Record<string, string | undefined> };

const DEFAULT_N8N_SALES_SHEET_WEBHOOK_URL =
  'https://ethan004.app.n8n.cloud/webhook/sales-demo-sheet';

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function normalizeSheetPayload(payload: unknown): {
  products: Record<string, unknown>[];
  orders: Record<string, unknown>[];
  customers: Record<string, unknown>[];
  deliveries: Record<string, unknown>[];
} {
  let root: unknown = payload;
  if (Array.isArray(root) && root.length > 0) {
    root = root[0];
  }

  if (root && typeof root === 'object') {
    const obj = root as Record<string, unknown>;
    const source =
      obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)
        ? (obj.data as Record<string, unknown>)
        : obj;

    return {
      products: Array.isArray(source.products)
        ? (source.products as Record<string, unknown>[])
        : [],
      orders: Array.isArray(source.orders)
        ? (source.orders as Record<string, unknown>[])
        : [],
      customers: Array.isArray(source.customers)
        ? (source.customers as Record<string, unknown>[])
        : [],
      deliveries: Array.isArray(source.deliveries)
        ? (source.deliveries as Record<string, unknown>[])
        : [],
    };
  }

  return { products: [], orders: [], customers: [], deliveries: [] };
}

export async function GET(request: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return Response.json(
        { error: 'Supabase server credentials are not configured yet.' },
        { status: 503 }
      );
    }

    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return Response.json(
        { error: 'Authentication required. Please log in to view the demo spreadsheet.' },
        { status: 401 }
      );
    }

    const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !userData?.user) {
      return Response.json(
        { error: 'Session expired or invalid. Please log in again.' },
        { status: 401 }
      );
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('is_blocked')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (profile?.is_blocked) {
      return Response.json(
        { error: 'Your demo access has been restricted by the administrator.' },
        { status: 403 }
      );
    }

    const sheetWebhookUrl =
      process.env.N8N_SALES_SHEET_WEBHOOK_URL || DEFAULT_N8N_SALES_SHEET_WEBHOOK_URL;
    const sheetStart = Date.now();
    const logSheetTelemetry = async (
      statusCode: number,
      meta: Record<string, unknown>
    ) => {
      try {
        await supabaseAdmin.from('site_telemetry').insert({
          event_type: 'api_health',
          target: 'demo-sheet',
          latency_ms: Math.max(0, Date.now() - sheetStart),
          status_code: statusCode,
          session_id: userData.user.id,
          meta,
        });
      } catch (telemetryErr) {
        console.error('Failed to log demo-sheet telemetry:', telemetryErr);
      }
    };

    let upstreamResponse: globalThis.Response;
    try {
      upstreamResponse = await fetch(sheetWebhookUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(20000),
      });
    } catch (fetchErr) {
      console.error('Failed to reach n8n sales sheet webhook:', fetchErr);
      await logSheetTelemetry(502, { ok: false, code: 'UPSTREAM_UNREACHABLE' });
      return Response.json(
        {
          error: 'Could not reach the live demo spreadsheet service right now.',
          products: [],
          orders: [],
          customers: [],
          deliveries: [],
        },
        { status: 502 }
      );
    }

    const rawText = await upstreamResponse.text();
    if (!upstreamResponse.ok) {
      console.error(`n8n sales sheet webhook HTTP ${upstreamResponse.status}:`, rawText);
      await logSheetTelemetry(upstreamResponse.status, { ok: false, code: 'UPSTREAM_ERROR' });
      return Response.json(
        {
          error: `Spreadsheet service returned status ${upstreamResponse.status}.`,
          products: [],
          orders: [],
          customers: [],
          deliveries: [],
        },
        { status: 502 }
      );
    }

    let parsed: unknown;
    try {
      parsed = rawText ? JSON.parse(rawText) : {};
    } catch (parseErr) {
      console.error('Invalid JSON from n8n sales sheet webhook:', parseErr);
      await logSheetTelemetry(502, { ok: false, code: 'INVALID_JSON' });
      return Response.json(
        {
          error: 'Spreadsheet service returned invalid JSON.',
          products: [],
          orders: [],
          customers: [],
          deliveries: [],
        },
        { status: 502 }
      );
    }

    await logSheetTelemetry(upstreamResponse.status, { ok: true });
    const normalized = normalizeSheetPayload(parsed);
    return Response.json(normalized);
  } catch (err) {
    console.error('GET /api/demo-sheet unexpected error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
