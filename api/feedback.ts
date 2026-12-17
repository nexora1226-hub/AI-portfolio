import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare const process: { env: Record<string, string | undefined> };

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function cleanText(value: unknown, maxLen: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

export async function GET() {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return Response.json(
        { error: 'Supabase server credentials are not configured yet.' },
        { status: 503 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from('feedback_comments')
      .select('id, author_name, comment, created_at')
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) {
      console.error('GET /api/feedback error:', error);
      return Response.json({ error: 'Failed to load feedback.' }, { status: 500 });
    }

    return Response.json({ items: data || [] }, { status: 200 });
  } catch (err) {
    console.error('GET /api/feedback unexpected error:', err);
    return Response.json({ error: 'Failed to load feedback.' }, { status: 500 });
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

    const body = (await request.json().catch(() => ({}))) as {
      authorName?: unknown;
      comment?: unknown;
      isAnonymous?: unknown;
    };

    const comment = cleanText(body.comment, 1000);
    if (comment.length < 3) {
      return Response.json(
        { error: 'Please write a comment (at least 3 characters).' },
        { status: 400 }
      );
    }

    const isAnonymous = Boolean(body.isAnonymous);
    const rawName = cleanText(body.authorName, 80);
    const authorName = isAnonymous || !rawName ? 'Anonymous' : rawName;

    const { data, error } = await supabaseAdmin
      .from('feedback_comments')
      .insert({ author_name: authorName, comment })
      .select('id, author_name, comment, created_at')
      .single();

    if (error || !data) {
      console.error('POST /api/feedback insert error:', error);
      return Response.json({ error: 'Could not save your feedback.' }, { status: 500 });
    }

    return Response.json({ ok: true, item: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/feedback unexpected error:', err);
    return Response.json({ error: 'Could not save your feedback.' }, { status: 500 });
  }
}
