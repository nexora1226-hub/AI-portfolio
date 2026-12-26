declare const process: { env: Record<string, string | undefined> };

const DEFAULT_N8N_STOCK_WEBHOOK_URL =
  'https://ethan004.app.n8n.cloud/webhook/ai-portfolio-stock-market';

function cleanString(value: unknown, maxLen = 40): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      symbol?: unknown;
      fromDate?: unknown;
      endDate?: unknown;
    };

    const symbol = cleanString(body.symbol, 20).toUpperCase();
    const fromDate = cleanString(body.fromDate, 20);
    const endDate = cleanString(body.endDate, 20);

    if (!symbol || !/^[A-Z0-9._-]{1,20}$/.test(symbol)) {
      return Response.json(
        { ok: false, error: 'Please enter a valid DSE stock ticker symbol.' },
        { status: 400 }
      );
    }

    const webhookUrl =
      process.env.N8N_STOCK_WEBHOOK_URL || DEFAULT_N8N_STOCK_WEBHOOK_URL;

    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain',
      },
      body: JSON.stringify({
        symbol,
        fromDate: fromDate || undefined,
        endDate: endDate || undefined,
      }),
      signal: AbortSignal.timeout(115000),
    });

    const data = (await upstream.json().catch(() => null)) as Record<string, unknown> | null;
    if (!upstream.ok || (data && data.ok === false)) {
      return Response.json(
        {
          ok: false,
          error:
            (typeof data?.message === 'string' && data.message) ||
            (typeof data?.error === 'string' && data.error) ||
            'Stock analysis failed.',
        },
        { status: upstream.ok ? 502 : upstream.status }
      );
    }

    return Response.json(data || { ok: false }, { status: 200 });
  } catch (err) {
    console.error('POST /api/stock-market error:', err);
    return Response.json(
      { ok: false, error: 'Stock analyzer timed out or failed.' },
      { status: 500 }
    );
  }
}
