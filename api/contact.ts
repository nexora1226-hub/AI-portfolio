declare const process: { env: Record<string, string | undefined> };

const DEFAULT_N8N_CONTACT_WEBHOOK_URL =
  'https://ethan004.app.n8n.cloud/webhook/website-contact-transmit';

function cleanString(value: unknown, maxLen = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: unknown;
      email?: unknown;
      company?: unknown;
      phone?: unknown;
      subject?: unknown;
      budget?: unknown;
      timeline?: unknown;
      message?: unknown;
    };

    const name = cleanString(body.name, 160);
    const email = cleanString(body.email, 200);
    const company = cleanString(body.company, 200);
    const phone = cleanString(body.phone, 60);
    const subject = cleanString(body.subject, 200) || 'New Website Inquiry';
    const budget = cleanString(body.budget, 120);
    const timeline = cleanString(body.timeline, 120);
    const message = cleanString(body.message, 4000);

    if (!name || !email || !message) {
      return Response.json(
        { ok: false, error: 'Name, email, and message are required.' },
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
      process.env.N8N_CONTACT_WEBHOOK_URL || DEFAULT_N8N_CONTACT_WEBHOOK_URL;

    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain',
      },
      body: JSON.stringify({
        name,
        email,
        company: company || undefined,
        phone: phone || undefined,
        subject,
        budget: budget || undefined,
        timeline: timeline || undefined,
        message,
      }),
      signal: AbortSignal.timeout(20000),
    });

    const data = (await upstream.json().catch(() => null)) as Record<string, unknown> | null;
    if (!upstream.ok || (data && data.ok === false)) {
      return Response.json(
        {
          ok: false,
          error:
            (typeof data?.message === 'string' && data.message) ||
            (typeof data?.error === 'string' && data.error) ||
            'Failed to transmit message.',
        },
        { status: upstream.ok ? 502 : upstream.status }
      );
    }

    return Response.json(
      data || { ok: true, status: 'transmitted' },
      { status: 200 }
    );
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return Response.json(
      { ok: false, error: 'Could not transmit message right now.' },
      { status: 500 }
    );
  }
}
