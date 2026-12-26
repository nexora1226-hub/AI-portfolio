import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare const process: { env: Record<string, string | undefined> };

const DEFAULT_PROJECT_ID = 'doctor-ai-chatbot';
const MAX_MESSAGE_LENGTH = 2000;

const PROJECT_CONFIG = {
  'doctor-ai-chatbot': {
    defaultLimit: 5,
    getWebhookUrl: () =>
      process.env.N8N_DOCTOR_WEBHOOK_URL ||
      'https://ethan004.app.n8n.cloud/webhook/medical-ai-assistant',
  },
  'facebook-sales-agent': {
    defaultLimit: 20,
    getWebhookUrl: () =>
      process.env.N8N_SALES_WEBHOOK_URL ||
      'https://ethan004.app.n8n.cloud/webhook/sales-agent-web-demo',
  },
  'whatsapp-business-engine': {
    defaultLimit: 20,
    getWebhookUrl: () =>
      process.env.N8N_WHATSAPP_WEBHOOK_URL ||
      'https://ethan004.app.n8n.cloud/webhook/sales-agent-web-demo',
  },
} as const;

type SupportedProjectId = keyof typeof PROJECT_CONFIG;

function getProjectConfig(projectId: string) {
  if (projectId in PROJECT_CONFIG) {
    return PROJECT_CONFIG[projectId as SupportedProjectId];
  }
  return null;
}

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

async function authenticateRequest(request: Request, supabaseAdmin: SupabaseClient) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return { error: 'Authentication required. Please log in to test this AI demo.', status: 401 };
  }

  const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !userData?.user) {
    return { error: 'Session expired or invalid. Please log in again.', status: 401 };
  }

  const user = userData.user;
  const adminEmails = getAdminEmails();
  const isDefaultAdmin = Boolean(user.email && adminEmails.includes(user.email.toLowerCase()));

  // Ensure profile exists (resilient even if user signed up before trigger ran)
  let { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id, email, full_name, avatar_url, role, is_blocked')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    const derivedName =
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      user.email?.split('@')[0] ||
      'User';
    const derivedAvatar =
      (user.user_metadata?.avatar_url as string) ||
      (user.user_metadata?.picture as string) ||
      null;

    const { data: createdProfile, error: upsertErr } = await supabaseAdmin
      .from('profiles')
      .upsert(
        {
          id: user.id,
          email: user.email || '',
          full_name: derivedName,
          avatar_url: derivedAvatar,
          role: isDefaultAdmin ? 'admin' : 'user',
        },
        { onConflict: 'id' }
      )
      .select('id, email, full_name, avatar_url, role, is_blocked')
      .single();

    if (upsertErr) {
      console.error('Failed to auto-provision profile:', upsertErr);
      return { error: 'Failed to load user profile.', status: 500 };
    }
    profile = createdProfile;
  } else if (isDefaultAdmin && profile.role !== 'admin') {
    const { data: promoted } = await supabaseAdmin
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', user.id)
      .select('id, email, full_name, avatar_url, role, is_blocked')
      .single();
    if (promoted) profile = promoted;
  }

  if (profile.is_blocked) {
    return { error: 'Your demo access has been restricted by the administrator.', status: 403 };
  }

  return { user, profile };
}

function extractN8nReply(payload: unknown): string {
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    if (!trimmed) return '';
    try {
      const parsed = JSON.parse(trimmed);
      return extractN8nReply(parsed);
    } catch {
      return trimmed;
    }
  }

  if (Array.isArray(payload) && payload.length > 0) {
    return extractN8nReply(payload[0]);
  }

  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate =
      obj.output ??
      obj.reply ??
      obj.response ??
      obj.text ??
      obj.message ??
      obj.answer ??
      (obj.data && typeof obj.data === 'object' ? extractN8nReply(obj.data) : undefined);

    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
    if (obj.json && typeof obj.json === 'object') {
      return extractN8nReply(obj.json);
    }
  }

  return '';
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

    const authResult = await authenticateRequest(request, supabaseAdmin);
    if ('error' in authResult) {
      return Response.json({ error: authResult.error }, { status: authResult.status });
    }

    const { user, profile } = authResult;
    const url = new URL(request.url);
    const projectId = (url.searchParams.get('projectId') || DEFAULT_PROJECT_ID).trim();
    const projectConfig = getProjectConfig(projectId);

    if (!projectConfig) {
      return Response.json(
        { error: `Unsupported demo projectId: "${projectId}".` },
        { status: 400 }
      );
    }

    // Fetch or initialize usage record
    await supabaseAdmin
      .from('demo_usage')
      .upsert(
        {
          user_id: user.id,
          project_id: projectId,
          messages_used: 0,
          max_messages: projectConfig.defaultLimit,
        },
        { onConflict: 'user_id,project_id', ignoreDuplicates: true }
      );

    const { data: usage } = await supabaseAdmin
      .from('demo_usage')
      .select('messages_used, max_messages')
      .eq('user_id', user.id)
      .eq('project_id', projectId)
      .maybeSingle();

    const { data: messages } = await supabaseAdmin
      .from('demo_messages')
      .select('id, role, content, created_at')
      .eq('user_id', user.id)
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })
      .limit(30);

    const isAdmin = profile.role === 'admin';
    const messagesUsed = usage?.messages_used ?? 0;
    const maxMessages = usage?.max_messages ?? projectConfig.defaultLimit;
    const remaining = isAdmin ? 999 : Math.max(maxMessages - messagesUsed, 0);

    return Response.json({
      profile,
      usage: {
        messagesUsed,
        maxMessages,
        remaining,
        isAdmin,
      },
      messages: messages || [],
    });
  } catch (err) {
    console.error('GET /api/doctor-chat unexpected error:', err);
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

    const authResult = await authenticateRequest(request, supabaseAdmin);
    if ('error' in authResult) {
      return Response.json({ error: authResult.error }, { status: authResult.status });
    }

    const { user, profile } = authResult;
    const body = (await request.json().catch(() => ({}))) as {
      message?: string;
      projectId?: string;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const projectId =
      typeof body.projectId === 'string' && body.projectId.trim()
        ? body.projectId.trim()
        : DEFAULT_PROJECT_ID;
    const projectConfig = getProjectConfig(projectId);

    if (!projectConfig) {
      return Response.json(
        { error: `Unsupported demo projectId: "${projectId}".` },
        { status: 400 }
      );
    }

    if (!message) {
      return Response.json({ error: 'Please write a message first.' }, { status: 400 });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      return Response.json(
        { error: `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).` },
        { status: 400 }
      );
    }

    // Load last 10 turns before consuming credit (mirrors Project 1 Window Buffer Memory)
    const { data: recentRows } = await supabaseAdmin
      .from('demo_messages')
      .select('role, content')
      .eq('user_id', user.id)
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(10);

    const history = (recentRows || []).reverse();

    // Atomically consume 1 demo credit in Postgres (prevents race condition bypass)
    const { data: creditRows, error: creditError } = await supabaseAdmin.rpc(
      'consume_demo_credit',
      {
        p_user_id: user.id,
        p_project_id: projectId,
      }
    );

    if (creditError || !creditRows || creditRows.length === 0) {
      console.error('consume_demo_credit RPC error:', creditError);
      return Response.json({ error: 'Unable to validate trial quota.' }, { status: 500 });
    }

    const credit = creditRows[0] as {
      allowed: boolean;
      messages_used: number;
      max_messages: number;
      is_admin: boolean;
    };

    if (!credit.allowed) {
      return Response.json(
        {
          error: `আপনার ${credit.max_messages}টি ফ্রি ডেমো মেসেজ শেষ হয়ে গেছে! ফুল আনলিমিটেড সিস্টেমের জন্য পঙ্কজের সাথে যোগাযোগ করুন।`,
          code: 'LIMIT_REACHED',
          usage: {
            messagesUsed: credit.messages_used,
            maxMessages: credit.max_messages,
            remaining: 0,
            isAdmin: credit.is_admin,
          },
        },
        { status: 429 }
      );
    }

    // Call n8n Webhook URL (stored securely on server)
    const webhookUrl = projectConfig.getWebhookUrl();
    let assistantReply = '';
    const n8nStart = Date.now();
    const logQueryTelemetry = async (
      statusCode: number,
      meta: Record<string, unknown>
    ) => {
      try {
        await supabaseAdmin.from('site_telemetry').insert({
          event_type: 'demo_query',
          target: projectId,
          latency_ms: Math.max(0, Date.now() - n8nStart),
          status_code: statusCode,
          session_id: `${projectId}:${user.id}`,
          meta,
        });
      } catch (telemetryErr) {
        console.error('Failed to log demo_query telemetry:', telemetryErr);
      }
    };

    try {
      const n8nResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain',
        },
        body: JSON.stringify({
          chatInput: message,
          message,
          sessionId: `${projectId}:${user.id}`,
          projectId,
          user: {
            id: user.id,
            email: user.email,
            name: profile.full_name || user.email,
            role: profile.role,
          },
          history,
        }),
        signal: AbortSignal.timeout(45000),
      });

      const rawText = await n8nResponse.text();

      if (!n8nResponse.ok) {
        console.error(`n8n webhook HTTP ${n8nResponse.status}:`, rawText);
        // Refund credit so user does not lose one of their 5 messages on upstream failure
        await supabaseAdmin.rpc('refund_demo_credit', {
          p_user_id: user.id,
          p_project_id: projectId,
        });
        await logQueryTelemetry(n8nResponse.status, { ok: false, code: 'UPSTREAM_ERROR' });

        const isTestWebhookInactive =
          n8nResponse.status === 404 && webhookUrl.includes('/webhook-test/');

        return Response.json(
          {
            error: isTestWebhookInactive
              ? 'n8n test webhook is currently not listening. Please activate the n8n workflow and switch to the production /webhook/ URL, or click "Execute workflow" in n8n.'
              : `AI workflow returned status ${n8nResponse.status}. Your message quota was not deducted.`,
            code: 'UPSTREAM_ERROR',
          },
          { status: 502 }
        );
      }

      assistantReply = extractN8nReply(rawText);

      if (!assistantReply) {
        await supabaseAdmin.rpc('refund_demo_credit', {
          p_user_id: user.id,
          p_project_id: projectId,
        });
        await logQueryTelemetry(502, { ok: false, code: 'EMPTY_UPSTREAM_REPLY' });
        return Response.json(
          {
            error:
              'n8n workflow responded with an empty message. Ensure your workflow ends with a "Respond to Webhook" node returning { "output": "..." }.',
            code: 'EMPTY_UPSTREAM_REPLY',
          },
          { status: 502 }
        );
      }

      await logQueryTelemetry(n8nResponse.status, { ok: true });
    } catch (fetchErr) {
      console.error('n8n webhook request failed:', fetchErr);
      await supabaseAdmin.rpc('refund_demo_credit', {
        p_user_id: user.id,
        p_project_id: projectId,
      });
      await logQueryTelemetry(502, { ok: false, code: 'UPSTREAM_UNREACHABLE' });
      return Response.json(
        {
          error:
            'Could not reach the AI automation server right now. Your demo message credit was refunded.',
          code: 'UPSTREAM_UNREACHABLE',
        },
        { status: 502 }
      );
    }

    // Persist both turns in Supabase demo_messages
    const { data: insertedRows, error: insertError } = await supabaseAdmin
      .from('demo_messages')
      .insert([
        { user_id: user.id, project_id: projectId, role: 'user', content: message },
        { user_id: user.id, project_id: projectId, role: 'assistant', content: assistantReply },
      ])
      .select('id, role, content, created_at');

    if (insertError) {
      console.error('Failed to store demo_messages:', insertError);
    }

    const remaining = credit.is_admin
      ? 999
      : Math.max(credit.max_messages - credit.messages_used, 0);

    return Response.json({
      reply: assistantReply,
      usage: {
        messagesUsed: credit.messages_used,
        maxMessages: credit.max_messages,
        remaining,
        isAdmin: credit.is_admin,
      },
      savedMessages: insertedRows || [],
    });
  } catch (err) {
    console.error('POST /api/doctor-chat unexpected error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
