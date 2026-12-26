declare const process: { env: Record<string, string | undefined> };

const DEFAULT_N8N_CID_WEBHOOK_URL =
  'https://ethan004.app.n8n.cloud/webhook/cid-incident-report';

function cleanString(value: unknown, maxLen = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      phone?: unknown;
      fullName?: unknown;
      email?: unknown;
      incidentLocation?: unknown;
      incidentTimestamp?: unknown;
      incidentDescription?: unknown;
    };

    const phone = cleanString(body.phone, 60);
    const fullName = cleanString(body.fullName, 160);
    const email = cleanString(body.email, 200);
    const incidentLocation = cleanString(body.incidentLocation, 300);
    const incidentTimestamp = cleanString(body.incidentTimestamp, 80);
    const incidentDescription = cleanString(body.incidentDescription, 3000);

    if (
      !phone ||
      !fullName ||
      !email ||
      !incidentLocation ||
      !incidentTimestamp ||
      !incidentDescription
    ) {
      return Response.json(
        { ok: false, message: 'All 6 CID incident fields are required.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { ok: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const webhookUrl =
      process.env.N8N_CID_WEBHOOK_URL || DEFAULT_N8N_CID_WEBHOOK_URL;

    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain',
      },
      body: JSON.stringify({
        phone,
        fullName,
        email,
        incidentLocation,
        incidentTimestamp,
        incidentDescription,
      }),
      signal: AbortSignal.timeout(30000),
    });

    const data = (await upstream.json().catch(() => null)) as Record<string, unknown> | null;
    if (!upstream.ok || (data && data.ok === false)) {
      return Response.json(
        {
          ok: false,
          message:
            (typeof data?.message === 'string' && data.message) ||
            'Failed to dispatch CID incident report.',
        },
        { status: upstream.ok ? 502 : upstream.status }
      );
    }

    return Response.json(data || { ok: true }, { status: 200 });
  } catch (err) {
    console.error('POST /api/cid-incident error:', err);
    return Response.json(
      { ok: false, message: 'CID dispatch service unavailable right now.' },
      { status: 500 }
    );
  }
}
