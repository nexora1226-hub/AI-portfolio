import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare const process: { env: Record<string, string | undefined> };

function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || 'nexora1226@gmail.com';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function requireAdmin(request: Request, supabaseAdmin: SupabaseClient) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return { error: 'Unauthorized', status: 401 };
  }

  const { data: userData, error: authErr } = await supabaseAdmin.auth.getUser(token);
  if (authErr || !userData?.user) {
    return { error: 'Invalid session token', status: 401 };
  }

  const user = userData.user;
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id, email, role, is_blocked')
    .eq('id', user.id)
    .maybeSingle();

  const isAllowlisted = Boolean(
    user.email && getAdminEmails().includes(user.email.toLowerCase())
  );

  if (!profile && isAllowlisted) {
    await supabaseAdmin.from('profiles').upsert(
      {
        id: user.id,
        email: user.email || '',
        full_name: (user.user_metadata?.full_name as string) || 'Admin',
        role: 'admin',
      },
      { onConflict: 'id' }
    );
  } else if (profile?.role !== 'admin' && !isAllowlisted) {
    return { error: 'Forbidden: Admin access required.', status: 403 };
  }

  return { adminUser: user };
}

interface TelemetryRow {
  created_at: string;
  event_type: string;
  target: string | null;
  latency_ms: number | null;
  status_code: number | null;
}

interface UsageRow {
  user_id: string;
  project_id: string;
  messages_used: number;
  max_messages: number;
}

const DEMO_PROJECTS = [
  { projectId: 'doctor-ai-chatbot', label: 'Doctor AI Chatbot', defaultMax: 5 },
  { projectId: 'facebook-sales-agent', label: 'Facebook Sales Agent', defaultMax: 20 },
  { projectId: 'whatsapp-business-engine', label: 'WhatsApp Business Engine', defaultMax: 20 },
] as const;

async function measureN8nHealth(): Promise<{ n8nPingMs: number; n8nHealthy: boolean }> {
  const healthUrl = process.env.N8N_HEALTH_URL || 'https://ethan004.app.n8n.cloud/healthz';
  const start = Date.now();
  try {
    const res = await fetch(healthUrl, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok || res.status === 204) {
      return { n8nPingMs: Math.max(1, Date.now() - start), n8nHealthy: true };
    }
    const optStart = Date.now();
    const optRes = await fetch('https://ethan004.app.n8n.cloud/webhook/medical-ai-assistant', {
      method: 'OPTIONS',
      signal: AbortSignal.timeout(5000),
    });
    return {
      n8nPingMs: Math.max(1, Date.now() - optStart),
      n8nHealthy: optRes.ok || optRes.status === 204 || optRes.status === 405,
    };
  } catch {
    return { n8nPingMs: Math.max(1, Date.now() - start), n8nHealthy: false };
  }
}

function formatBucketLabel(date: Date, range: '24h' | '7d'): string {
  if (range === '24h') {
    return `${String(date.getUTCHours()).padStart(2, '0')}:00`;
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getUTCMonth()]} ${String(date.getUTCDate()).padStart(2, '0')}`;
}

function getBucketKey(date: Date, range: '24h' | '7d'): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  if (range === '24h') {
    const h = String(date.getUTCHours()).padStart(2, '0');
    return `${y}-${m}-${d}T${h}`;
  }
  return `${y}-${m}-${d}`;
}

function buildAnalytics(params: {
  range: '24h' | '7d';
  telemetryRows: TelemetryRow[];
  usages: UsageRow[];
  totalUsers: number;
  totalInquiries: number;
  dbPingMs: number;
  n8nPingMs: number;
  n8nHealthy: boolean;
}) {
  const { range, telemetryRows, usages, totalUsers, totalInquiries, dbPingMs, n8nPingMs, n8nHealthy } = params;
  const hours = range === '7d' ? 168 : 24;

  const queries = telemetryRows.filter((r) => r.event_type === 'demo_query');
  const apiHealth = telemetryRows.filter((r) => r.event_type === 'api_health');
  const pageViews = telemetryRows.filter((r) => r.event_type === 'page_view');
  const interactions = telemetryRows.filter(
    (r) =>
      r.event_type === 'project_open' ||
      r.event_type === 'demo_query' ||
      r.event_type === 'contact_submit'
  );

  const latencySource = telemetryRows.filter(
    (r) =>
      (r.event_type === 'demo_query' || r.event_type === 'api_health') &&
      typeof r.latency_ms === 'number' &&
      r.latency_ms >= 0
  );
  const sortedLatencies = latencySource
    .map((r) => r.latency_ms as number)
    .sort((a, b) => a - b);

  const avgServerLatencyMs =
    sortedLatencies.length > 0
      ? Math.round(sortedLatencies.reduce((sum, v) => sum + v, 0) / sortedLatencies.length)
      : 0;

  const p95Index =
    sortedLatencies.length > 0
      ? Math.min(sortedLatencies.length - 1, Math.floor(sortedLatencies.length * 0.95))
      : 0;
  const p95ServerLatencyMs = sortedLatencies.length > 0 ? sortedLatencies[p95Index] : 0;

  const totalQueries = queries.length;
  const queriesPerHour = Number((totalQueries / hours).toFixed(2));
  const totalInteractions = interactions.length;
  const interactionRatePct =
    pageViews.length > 0
      ? Math.min(100, Number(((totalInteractions / pageViews.length) * 100).toFixed(1)))
      : totalInteractions > 0
        ? 100
        : 0;

  const serverCalls = [...queries, ...apiHealth];
  const serverErrors = serverCalls.filter(
    (r) => typeof r.status_code === 'number' && r.status_code >= 400
  );
  const errorRatePct =
    serverCalls.length > 0
      ? Number(((serverErrors.length / serverCalls.length) * 100).toFixed(1))
      : 0;

  // Time series buckets
  const bucketCount = range === '7d' ? 7 : 24;
  const stepMs = range === '7d' ? 86400_000 : 3600_000;
  const now = Date.now();
  const buckets = new Map<
    string,
    { label: string; queries: number; interactions: number; latencySum: number; latencyCount: number }
  >();

  for (let i = bucketCount - 1; i >= 0; i--) {
    const d = new Date(now - i * stepMs);
    const key = getBucketKey(d, range);
    buckets.set(key, {
      label: formatBucketLabel(d, range),
      queries: 0,
      interactions: 0,
      latencySum: 0,
      latencyCount: 0,
    });
  }

  for (const row of telemetryRows) {
    const key = getBucketKey(new Date(row.created_at), range);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (row.event_type === 'demo_query') bucket.queries += 1;
    if (
      row.event_type === 'project_open' ||
      row.event_type === 'demo_query' ||
      row.event_type === 'contact_submit'
    ) {
      bucket.interactions += 1;
    }
    if (
      (row.event_type === 'demo_query' || row.event_type === 'api_health') &&
      typeof row.latency_ms === 'number' &&
      row.latency_ms >= 0
    ) {
      bucket.latencySum += row.latency_ms;
      bucket.latencyCount += 1;
    }
  }

  const timeSeries = Array.from(buckets.values()).map((b) => ({
    label: b.label,
    queries: b.queries,
    interactions: b.interactions,
    avgLatencyMs: b.latencyCount > 0 ? Math.round(b.latencySum / b.latencyCount) : 0,
  }));

  // Project breakdown
  const projectBreakdown = DEMO_PROJECTS.map((proj) => {
    const projUsages = usages.filter((u) => u.project_id === proj.projectId);
    const quotaUsed = projUsages.reduce((sum, u) => sum + (u.messages_used || 0), 0);
    const quotaMax =
      projUsages.length > 0
        ? projUsages.reduce((sum, u) => sum + (u.max_messages || proj.defaultMax), 0)
        : proj.defaultMax;
    const projQueries = queries.filter((r) => r.target === proj.projectId).length;
    const projOpens = telemetryRows.filter(
      (r) => r.event_type === 'project_open' && r.target === proj.projectId
    ).length;

    return {
      projectId: proj.projectId,
      label: proj.label,
      queries: projQueries,
      opens: projOpens,
      quotaUsed,
      quotaMax,
    };
  });

  // Endpoint speeds
  const speedMap = new Map<string, { latencySum: number; latencyCount: number; count: number; errorCount: number }>();
  for (const row of serverCalls) {
    const target = row.target || 'unknown';
    const entry = speedMap.get(target) || { latencySum: 0, latencyCount: 0, count: 0, errorCount: 0 };
    entry.count += 1;
    if (typeof row.status_code === 'number' && row.status_code >= 400) {
      entry.errorCount += 1;
    }
    if (typeof row.latency_ms === 'number' && row.latency_ms >= 0) {
      entry.latencySum += row.latency_ms;
      entry.latencyCount += 1;
    }
    speedMap.set(target, entry);
  }

  const endpointSpeeds = Array.from(speedMap.entries())
    .map(([target, s]) => ({
      target,
      avgLatencyMs: s.latencyCount > 0 ? Math.round(s.latencySum / s.latencyCount) : 0,
      count: s.count,
      errorCount: s.errorCount,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    range,
    summary: {
      totalQueries,
      queriesPerHour,
      avgServerLatencyMs,
      p95ServerLatencyMs,
      dbPingMs,
      n8nPingMs,
      n8nHealthy,
      totalInteractions,
      interactionRatePct,
      errorRatePct,
      totalUsers,
      totalInquiries,
    },
    timeSeries,
    projectBreakdown,
    endpointSpeeds,
  };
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

    const url = new URL(request.url);
    if (url.searchParams.get('public') === 'layout') {
      const { data: setting } = await supabaseAdmin
        .from('site_settings')
        .select('value')
        .eq('key', 'portfolio_layout')
        .maybeSingle();
      const layout = setting?.value === 'agency' ? 'agency' : 'present';
      return Response.json({ layout });
    }

    const auth = await requireAdmin(request, supabaseAdmin);
    if ('error' in auth) {
      return Response.json({ error: auth.error }, { status: auth.status });
    }

    const range: '24h' | '7d' = url.searchParams.get('range') === '7d' ? '7d' : '24h';
    const hours = range === '7d' ? 168 : 24;
    const sinceIso = new Date(Date.now() - hours * 3600_000).toISOString();

    const dbStart = Date.now();
    const [
      { data: profiles },
      { data: usages },
      { data: inquiries },
      { data: recentChats },
      telemetryResult,
      n8nHealth,
      layoutSettingResult,
    ] = await Promise.all([
      supabaseAdmin
        .from('profiles')
        .select('id, email, full_name, avatar_url, role, is_blocked, created_at')
        .order('created_at', { ascending: false })
        .limit(100),
      supabaseAdmin
        .from('demo_usage')
        .select('user_id, project_id, messages_used, max_messages, updated_at'),
      supabaseAdmin
        .from('contact_inquiries')
        .select('id, created_at, name, email, subject, message, status')
        .order('created_at', { ascending: false })
        .limit(100),
      supabaseAdmin
        .from('demo_messages')
        .select('id, user_id, project_id, role, content, created_at')
        .order('created_at', { ascending: false })
        .limit(40),
      supabaseAdmin
        .from('site_telemetry')
        .select('created_at, event_type, target, latency_ms, status_code')
        .gte('created_at', sinceIso)
        .order('created_at', { ascending: true })
        .limit(5000),
      measureN8nHealth(),
      supabaseAdmin
        .from('site_settings')
        .select('value')
        .eq('key', 'portfolio_layout')
        .maybeSingle(),
    ]);
    const dbPingMs = Math.max(1, Date.now() - dbStart);

    const telemetryRows: TelemetryRow[] =
      !telemetryResult.error && Array.isArray(telemetryResult.data)
        ? (telemetryResult.data as TelemetryRow[])
        : [];

    const analytics = buildAnalytics({
      range,
      telemetryRows,
      usages: (usages || []) as UsageRow[],
      totalUsers: (profiles || []).length,
      totalInquiries: (inquiries || []).length,
      dbPingMs,
      n8nPingMs: n8nHealth.n8nPingMs,
      n8nHealthy: n8nHealth.n8nHealthy,
    });

    return Response.json({
      users: (profiles || []).map((p) => {
        const userUsages = (usages || []).filter((u) => u.user_id === p.id);
        return { ...p, usages: userUsages };
      }),
      inquiries: inquiries || [],
      recentChats: recentChats || [],
      analytics,
      layout: layoutSettingResult?.data?.value === 'agency' ? 'agency' : 'present',
    });
  } catch (err) {
    console.error('GET /api/admin error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return Response.json(
        { error: 'Supabase server credentials are not configured yet.' },
        { status: 503 }
      );
    }

    const auth = await requireAdmin(request, supabaseAdmin);
    if ('error' in auth) {
      return Response.json({ error: auth.error }, { status: auth.status });
    }

    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      targetUserId?: string;
      projectId?: string;
      maxMessages?: number;
      isBlocked?: boolean;
      inquiryId?: string;
      status?: string;
      layout?: string;
    };

    if (body.action === 'set_layout') {
      const nextLayout = body.layout === 'agency' ? 'agency' : body.layout === 'present' ? 'present' : null;
      if (!nextLayout) {
        return Response.json({ error: 'Invalid layout. Must be "present" or "agency".' }, { status: 400 });
      }
      const { error } = await supabaseAdmin.from('site_settings').upsert(
        {
          key: 'portfolio_layout',
          value: nextLayout,
          updated_at: new Date().toISOString(),
          updated_by: auth.adminUser.id,
        },
        { onConflict: 'key' }
      );
      if (error) throw error;
      return Response.json({ success: true, layout: nextLayout });
    }

    if (body.action === 'reset_quota' && body.targetUserId) {
      const projectId = (body.projectId || 'doctor-ai-chatbot').trim();
      const defaultMaxByProject: Record<string, number> = {
        'doctor-ai-chatbot': 5,
        'facebook-sales-agent': 20,
        'whatsapp-business-engine': 20,
      };
      if (!(projectId in defaultMaxByProject)) {
        return Response.json({ error: `Unsupported projectId: "${projectId}".` }, { status: 400 });
      }
      const defaultMax = defaultMaxByProject[projectId];
      const { error } = await supabaseAdmin.from('demo_usage').upsert(
        {
          user_id: body.targetUserId,
          project_id: projectId,
          messages_used: 0,
          max_messages: typeof body.maxMessages === 'number' ? body.maxMessages : defaultMax,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,project_id' }
      );
      if (error) throw error;
      return Response.json({ success: true });
    }

    if (body.action === 'toggle_block' && body.targetUserId) {
      if (body.targetUserId === auth.adminUser.id) {
        return Response.json({ error: 'Cannot block yourself.' }, { status: 400 });
      }
      const { error } = await supabaseAdmin
        .from('profiles')
        .update({ is_blocked: Boolean(body.isBlocked) })
        .eq('id', body.targetUserId);
      if (error) throw error;
      return Response.json({ success: true });
    }

    if (body.action === 'update_inquiry_status' && body.inquiryId && body.status) {
      const allowedStatuses = ['unread', 'in_progress', 'resolved', 'archived'];
      if (!allowedStatuses.includes(body.status)) {
        return Response.json({ error: 'Invalid status' }, { status: 400 });
      }
      const { error } = await supabaseAdmin
        .from('contact_inquiries')
        .update({ status: body.status })
        .eq('id', body.inquiryId);
      if (error) throw error;
      return Response.json({ success: true });
    }

    return Response.json({ error: 'Unsupported admin action' }, { status: 400 });
  } catch (err) {
    console.error('POST /api/admin error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
