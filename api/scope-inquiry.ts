import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare const process: { env: Record<string, string | undefined> };

const DEFAULT_N8N_SCOPE_WEBHOOK_URL =
  'https://ethan004.app.n8n.cloud/webhook/ai-automation-scope-inquiry';

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function cleanString(value: unknown, maxLen = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      fullName?: unknown;
      email?: unknown;
      companyName?: unknown;
      industry?: unknown;
      automationScope?: unknown;
      timeline?: unknown;
      phone?: unknown;
    };

    const fullName = cleanString(body.fullName, 160);
    const email = cleanString(body.email, 200);
    const companyName = cleanString(body.companyName, 200);
    const industry = cleanString(body.industry, 160);
    const automationScope = cleanString(body.automationScope, 3000);
    const timeline = cleanString(body.timeline, 120);
    const phone = cleanString(body.phone, 60);

    if (!fullName || !email || !companyName || !automationScope) {
      return Response.json(
        {
          ok: false,
          error: 'Please fill in all required fields: Full Name, Email, Company Name, and Automation Scope.',
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { ok: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const webhookUrl =
      process.env.N8N_SCOPE_WEBHOOK_URL || DEFAULT_N8N_SCOPE_WEBHOOK_URL;
    const supabaseAdmin = getSupabaseAdmin();
    const start = Date.now();

    const logScopeTelemetry = async (
      statusCode: number,
      meta: Record<string, unknown>
    ) => {
      if (!supabaseAdmin) return;
      try {
        await supabaseAdmin.from('site_telemetry').insert({
          event_type: 'contact_submit',
          target: 'application-confirmation-email',
          latency_ms: Math.max(0, Date.now() - start),
          status_code: statusCode,
          meta,
        });
      } catch (telemetryErr) {
        console.error('Failed to log scope-inquiry telemetry:', telemetryErr);
      }
    };

    let upstreamResponse: globalThis.Response;
    try {
      upstreamResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain',
        },
        body: JSON.stringify({
          fullName,
          email,
          companyName,
          industry,
          automationScope,
          timeline,
          phone,
          source: 'portfolio-scope-form',
        }),
        signal: AbortSignal.timeout(20000),
      });
    } catch (fetchErr) {
      console.error('Failed to reach n8n scope webhook:', fetchErr);
      await logScopeTelemetry(502, { ok: false, code: 'UPSTREAM_UNREACHABLE' });
      return Response.json(
        {
          ok: false,
          error: 'Could not reach the confirmation pipeline right now. Please try again shortly.',
        },
        { status: 502 }
      );
    }

    const rawText = await upstreamResponse.text();
    if (!upstreamResponse.ok) {
      console.error(`n8n scope webhook HTTP ${upstreamResponse.status}:`, rawText);
      await logScopeTelemetry(upstreamResponse.status, { ok: false, code: 'UPSTREAM_ERROR' });
      return Response.json(
        {
          ok: false,
          error: `Confirmation pipeline returned status ${upstreamResponse.status}.`,
        },
        { status: 502 }
      );
    }

    let upstreamData: Record<string, unknown> = {};
    if (rawText) {
      try {
        const parsed = JSON.parse(rawText);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          upstreamData = parsed as Record<string, unknown>;
        }
      } catch {
        // Non-JSON upstream confirmation text is still valid on HTTP 2xx
      }
    }

    await logScopeTelemetry(upstreamResponse.status, {
      ok: true,
      industry: industry || null,
      timeline: timeline || null,
    });

    return Response.json(
      {
        ...upstreamData,
        ok: true,
        status: 'submitted',
        latencyMs: Math.max(0, Date.now() - start),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('POST /api/scope-inquiry unexpected error:', err);
    return Response.json(
      { ok: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
