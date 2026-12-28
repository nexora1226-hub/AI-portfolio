import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const config = {
  runtime: 'nodejs',
};

const PROJECT_ID = 'multi-platform-leads';
const DEFAULT_SPREADSHEET_ID = '1rriOxY2D5MfijM6i1ZIYu-bQM6X3y1QeEVNScU417XA';
const MAX_TABS_PER_SPREADSHEET = 180;

function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || 'nexora1226@gmail.com';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Supabase server credentials are not configured.');
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function authenticateUser(request: Request, supabaseAdmin: SupabaseClient) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      error: 'Authentication required. Please sign in to run the Lead Generation demo.',
      status: 401,
    };
  }

  const token = authHeader.slice(7).trim();
  const {
    data: { user },
    error: authError,
  } = await supabaseAdmin.auth.getUser(token);

  if (authError || !user) {
    return {
      error: 'Invalid or expired session. Please sign in again.',
      status: 401,
    };
  }

  const adminEmails = getAdminEmails();
  const isDefaultAdmin = Boolean(user.email && adminEmails.includes(user.email.toLowerCase()));

  let { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, role, is_blocked')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile && !profileError) {
    const { data: created } = await supabaseAdmin
      .from('profiles')
      .upsert(
        {
          id: user.id,
          email: user.email || '',
          full_name:
            (user.user_metadata?.full_name as string) ||
            (user.user_metadata?.name as string) ||
            user.email?.split('@')[0] ||
            'User',
          role: isDefaultAdmin ? 'admin' : 'user',
        },
        { onConflict: 'id' }
      )
      .select('id, role, is_blocked')
      .single();
    profile = created;
  } else if (profile && isDefaultAdmin && profile.role !== 'admin') {
    const { data: promoted } = await supabaseAdmin
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', user.id)
      .select('id, role, is_blocked')
      .single();
    if (promoted) profile = promoted;
  }

  if (!profile) {
    return { error: 'Failed to load user profile.', status: 403 };
  }

  if (profile.is_blocked) {
    return { error: 'Your account has been suspended by an administrator.', status: 403 };
  }

  return { user, profile };
}

function mapLeadRow(row: Record<string, unknown>) {
  return {
    placeId: String(row.place_id ?? ''),
    title: String(row.title ?? ''),
    categoryName: String(row.category_name ?? ''),
    price: String(row.price ?? ''),
    rating: String(row.rating ?? ''),
    reviewsCount: Number(row.reviews_count ?? 0),
    phone: String(row.phone ?? ''),
    website: String(row.website ?? ''),
    emails: String(row.emails ?? ''),
    address: String(row.address ?? ''),
    city: String(row.city ?? ''),
    postalCode: String(row.postal_code ?? ''),
    countryCode: String(row.country_code ?? ''),
    googleMapsUrl: String(row.google_maps_url ?? ''),
    leadQualityScore: String(row.lead_quality_score ?? ''),
    searchKeyword: String(row.search_keyword ?? ''),
    searchLocation: String(row.search_location ?? ''),
    scrapedAt: String(row.scraped_at ?? ''),
  };
}

async function getUserUsage(supabaseAdmin: SupabaseClient, userId: string, isAdmin: boolean) {
  const { data: usageRow } = await supabaseAdmin
    .from('demo_usage')
    .select('messages_used, max_messages')
    .eq('user_id', userId)
    .eq('project_id', PROJECT_ID)
    .maybeSingle();

  const used = usageRow?.messages_used ?? 0;
  const max = usageRow?.max_messages ?? 5;
  const remaining = isAdmin ? 9999 : Math.max(0, max - used);

  return { used, max, remaining, isAdmin };
}

export async function GET(request: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const auth = await authenticateUser(request, supabaseAdmin);
    if ('error' in auth) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const { user, profile } = auth;
    const isAdmin = profile.role === 'admin';
    const usage = await getUserUsage(supabaseAdmin, user.id, isAdmin);

    const { data: rows, error: leadsErr } = await supabaseAdmin
      .from('lead_gen_leads')
      .select('*')
      .eq('user_id', user.id)
      .order('scraped_at', { ascending: false })
      .limit(250);

    if (leadsErr) {
      return Response.json(
        { ok: false, error: 'Unable to load saved lead history.' },
        { status: 500 }
      );
    }

    return Response.json({
      ok: true,
      leads: (rows || []).map((r) => mapLeadRow(r as Record<string, unknown>)),
      usage,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const auth = await authenticateUser(request, supabaseAdmin);
    if ('error' in auth) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const { user, profile } = auth;
    const isAdmin = profile.role === 'admin';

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

    // Atomically consume 1 lead-gen quota credit (5 max for demo users, unlimited for admins)
    const { data: creditRows, error: creditError } = await supabaseAdmin.rpc(
      'consume_demo_credit',
      {
        p_user_id: user.id,
        p_project_id: PROJECT_ID,
      }
    );

    if (creditError || !creditRows || creditRows.length === 0) {
      return Response.json({ ok: false, error: 'Unable to validate demo quota.' }, { status: 500 });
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
          ok: false,
          code: 'LIMIT_REACHED',
          error: `You have used all ${credit.max_messages} free Lead Generation runs. Contact PK to unlock unlimited lead generation.`,
          usage: {
            used: credit.messages_used,
            max: credit.max_messages,
            remaining: 0,
            isAdmin: credit.is_admin,
          },
        },
        { status: 429 }
      );
    }

    // Resolve user's private Google Sheet tab & active spreadsheet (with automatic Part N rollover)
    const shortId = user.id.replace(/-/g, '').slice(0, 8);
    const defaultTab = `leads_${shortId}`;

    const { data: existingSheet } = await supabaseAdmin
      .from('lead_gen_user_sheets')
      .select('spreadsheet_id, sheet_tab')
      .eq('user_id', user.id)
      .maybeSingle();

    let spreadsheetId = existingSheet?.spreadsheet_id || DEFAULT_SPREADSHEET_ID;
    const sheetTab = existingSheet?.sheet_tab || defaultTab;
    let partNumber = 1;
    let needsNewSpreadsheet = false;
    let nextPartNumber = 2;
    let activeSheetRow: { id: string; part_number: number; tab_count: number } | null = null;

    if (!existingSheet) {
      const { data: activeRow } = await supabaseAdmin
        .from('lead_gen_spreadsheets')
        .select('id, part_number, tab_count')
        .eq('is_active', true)
        .order('part_number', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (activeRow) {
        activeSheetRow = activeRow;
        spreadsheetId = activeRow.id;
        partNumber = activeRow.part_number;
        if ((activeRow.tab_count ?? 0) >= MAX_TABS_PER_SPREADSHEET) {
          needsNewSpreadsheet = true;
          nextPartNumber = activeRow.part_number + 1;
        }
      }
    }

    const webhookUrl =
      process.env.N8N_LEAD_GEN_WEBHOOK_URL ||
      'https://ethan004.app.n8n.cloud/webhook/ai-portfolio-lead-gen';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000);

    let parsed: Record<string, unknown> = {};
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
          spreadsheetId,
          sheetTab,
          partNumber,
          needsNewSpreadsheet,
          nextPartNumber,
        }),
        signal: controller.signal,
      });

      const rawText = await n8nResponse.text();
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { raw: rawText };
      }

      if (!n8nResponse.ok || parsed?.ok === false) {
        await supabaseAdmin.rpc('refund_demo_credit', {
          p_user_id: user.id,
          p_project_id: PROJECT_ID,
        });
        return Response.json(
          {
            ok: false,
            error:
              (typeof parsed?.error === 'string' && parsed.error) ||
              (typeof parsed?.message === 'string' && parsed.message) ||
              `Lead generation workflow returned HTTP ${n8nResponse.status}.`,
          },
          { status: n8nResponse.status >= 400 && n8nResponse.status < 600 ? n8nResponse.status : 502 }
        );
      }
    } catch (fetchErr) {
      await supabaseAdmin.rpc('refund_demo_credit', {
        p_user_id: user.id,
        p_project_id: PROJECT_ID,
      });
      throw fetchErr;
    } finally {
      clearTimeout(timeoutId);
    }

    // Persist spreadsheet assignment / rollover in Supabase (never expose spreadsheetId/URL to client)
    const resolvedSpreadsheetId =
      (typeof parsed.spreadsheetId === 'string' && parsed.spreadsheetId) || spreadsheetId;
    const resolvedPartNumber =
      (typeof parsed.partNumber === 'number' && parsed.partNumber) || partNumber;
    const rolledOver = Boolean(parsed.rolledOver);

    if (rolledOver && resolvedSpreadsheetId !== spreadsheetId) {
      await supabaseAdmin
        .from('lead_gen_spreadsheets')
        .update({ is_active: false })
        .eq('is_active', true);

      await supabaseAdmin.from('lead_gen_spreadsheets').upsert(
        {
          id: resolvedSpreadsheetId,
          part_number: resolvedPartNumber,
          title: `AI Portfolio Leads - Part ${resolvedPartNumber}`,
          tab_count: 1,
          is_active: true,
        },
        { onConflict: 'id' }
      );
    } else if (!existingSheet && activeSheetRow) {
      await supabaseAdmin
        .from('lead_gen_spreadsheets')
        .update({ tab_count: (activeSheetRow.tab_count ?? 0) + 1 })
        .eq('id', activeSheetRow.id);
    }

    if (!existingSheet || rolledOver) {
      await supabaseAdmin.from('lead_gen_user_sheets').upsert(
        {
          user_id: user.id,
          spreadsheet_id: resolvedSpreadsheetId,
          sheet_tab: sheetTab,
        },
        { onConflict: 'user_id' }
      );
    }

    // Persist newly generated leads into user's private Postgres history
    const rawLeads = Array.isArray(parsed.leads) ? (parsed.leads as Record<string, unknown>[]) : [];
    if (rawLeads.length > 0) {
      const rowsToUpsert = rawLeads.map((l) => ({
        user_id: user.id,
        place_id: String(l.placeId || `${l.title || 'lead'}|${l.address || ''}`).slice(0, 250),
        title: String(l.title ?? ''),
        category_name: String(l.categoryName ?? ''),
        price: String(l.price ?? ''),
        rating: String(l.rating ?? ''),
        reviews_count: Number(l.reviewsCount ?? 0) || 0,
        phone: String(l.phone ?? ''),
        website: String(l.website ?? ''),
        emails: String(l.emails ?? ''),
        address: String(l.address ?? ''),
        city: String(l.city ?? ''),
        postal_code: String(l.postalCode ?? ''),
        country_code: String(l.countryCode ?? ''),
        google_maps_url: String(l.googleMapsUrl ?? ''),
        lead_quality_score: String(l.leadQualityScore ?? ''),
        search_keyword: String(l.searchKeyword ?? keyword),
        search_location: String(l.searchLocation ?? location),
        scraped_at: new Date().toISOString(),
      }));

      await supabaseAdmin
        .from('lead_gen_leads')
        .upsert(rowsToUpsert, { onConflict: 'user_id,place_id' });
    }

    const { data: allUserRows } = await supabaseAdmin
      .from('lead_gen_leads')
      .select('*')
      .eq('user_id', user.id)
      .order('scraped_at', { ascending: false })
      .limit(250);

    const usage = {
      used: credit.messages_used,
      max: credit.max_messages,
      remaining: isAdmin ? 9999 : Math.max(0, credit.max_messages - credit.messages_used),
      isAdmin: credit.is_admin,
    };

    return Response.json(
      {
        ok: true,
        count: rawLeads.length,
        keyword,
        location,
        leads: (allUserRows || []).map((r) => mapLeadRow(r as Record<string, unknown>)),
        usage,
      },
      { status: 200 }
    );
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
