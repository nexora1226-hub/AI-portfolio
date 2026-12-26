declare const process: { env: Record<string, string | undefined> };

const DEFAULT_N8N_RAG_CHAT_URL =
  'https://ethan004.app.n8n.cloud/webhook/85874c16-4322-4923-a472-07b2caf4d08a/chat';

const FAQ_SECTIONS = [
  {
    keywords: ['refund', 'return', 'replace', 'money back', 'damaged', 'defective'],
    answer:
      'Refund & Return Policy (Farhan Store FAQ):\n• 7-day easy return & full refund for unused items in original packaging.\n• Defective or damaged items on arrival are replaced free within 48 hours.\n• Refunds are processed within 3–5 business days to bKash, Nagad, or card.',
  },
  {
    keywords: ['delivery', 'shipping', 'ship', 'dhaka', 'time', 'charge', 'courier'],
    answer:
      'Delivery Time & Shipping (Farhan Store FAQ):\n• Inside Dhaka Metro: 24–48 hours (BDT 60 delivery charge).\n• Outside Dhaka (Nationwide): 3–5 business days (BDT 120 delivery charge).\n• Free delivery on orders above BDT 3,500.',
  },
  {
    keywords: ['warranty', 'guarantee', 'watch', 'headphone', 'keyboard', 'repair'],
    answer:
      'Warranty Coverage (Farhan Store FAQ):\n• Smartwatches (Farhan Watch Pro X2): 12-month official replacement warranty.\n• Wireless Headphones (SoundPulse ANC): 6-month official warranty.\n• Mechanical Keyboards (KeyCraft K75): 12-month switch & PCB warranty.\n• Physical or water damage is not covered unless IP68 rated.',
  },
  {
    keywords: ['office', 'hour', 'hours', 'open', 'close', 'support', 'contact', 'time', 'friday'],
    answer:
      'Office Hours & Support (Farhan Store FAQ):\n• Support Hours: Saturday to Thursday, 10:00 AM – 8:00 PM (GMT+6).\n• Friday: Closed (AI Assistant remains available 24/7).\n• Location: Dhaka, Bangladesh | Email: nexora1226@gmail.com',
  },
  {
    keywords: ['pay', 'payment', 'bkash', 'nagad', 'rocket', 'cod', 'cash', 'card'],
    answer:
      'Payment Methods (Farhan Store FAQ):\n• Cash on Delivery (COD), bKash, Nagad, Rocket, and Visa/Mastercard.',
  },
];

function matchFaqFallback(query: string): string {
  const q = query.toLowerCase();
  const matched = FAQ_SECTIONS.filter((s) =>
    s.keywords.some((kw) => q.includes(kw))
  );
  if (matched.length > 0) {
    return matched.map((m) => m.answer).join('\n\n');
  }
  return [
    'Farhan Store Fixed FAQ Summary:',
    '• Refund: 7-day easy return; 3–5 business days refund to bKash/Nagad/card.',
    '• Delivery: 24–48h inside Dhaka (BDT 60), 3–5 days nationwide (BDT 120), free over BDT 3,500.',
    '• Warranty: 12 months on Smartwatches & Mechanical Keyboards, 6 months on Wireless Headphones.',
    '• Office Hours: Sat–Thu, 10:00 AM – 8:00 PM (GMT+6); AI Assistant 24/7.',
    '• Payments: COD, bKash, Nagad, Rocket, Visa/Mastercard.',
  ].join('\n');
}

function parseN8nChatStream(rawText: string): { reply: string; error: string } {
  const trimmed = rawText.trim();
  if (!trimmed) return { reply: '', error: 'Empty response from RAG workflow.' };

  // Handle standard JSON object first
  if (trimmed.startsWith('{') && !trimmed.includes('\n')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      if (obj.type === 'error' && typeof obj.content === 'string') {
        return { reply: '', error: obj.content };
      }
      const text =
        (typeof obj.output === 'string' && obj.output) ||
        (typeof obj.text === 'string' && obj.text) ||
        (typeof obj.reply === 'string' && obj.reply) ||
        (typeof obj.content === 'string' && obj.content) ||
        '';
      return { reply: text.trim(), error: '' };
    } catch {
      // Fall through to NDJSON parsing
    }
  }

  let reply = '';
  let lastError = '';
  for (const line of trimmed.split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean) continue;
    try {
      const evt = JSON.parse(clean) as { type?: string; content?: string; output?: string };
      if (evt.type === 'item' && typeof evt.content === 'string') {
        reply += evt.content;
      } else if (evt.type === 'error' && typeof evt.content === 'string') {
        lastError = evt.content;
      } else if (typeof evt.output === 'string') {
        reply += evt.output;
      }
    } catch {
      // Ignore non-JSON chunk
    }
  }

  return { reply: reply.trim(), error: lastError };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      message?: unknown;
      sessionId?: unknown;
    };

    const message =
      typeof body.message === 'string' ? body.message.trim().slice(0, 1000) : '';
    const sessionId =
      typeof body.sessionId === 'string' && body.sessionId.trim()
        ? body.sessionId.trim().slice(0, 120)
        : 'portfolio-rag-guest';

    if (!message) {
      return Response.json(
        { ok: false, error: 'Please enter a question for Farhan Store Assistant.' },
        { status: 400 }
      );
    }

    const ragUrl = process.env.N8N_RAG_CHAT_URL || DEFAULT_N8N_RAG_CHAT_URL;

    try {
      const upstream = await fetch(ragUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sendMessage',
          chatInput: message,
          sessionId,
        }),
        signal: AbortSignal.timeout(25000),
      });

      const rawText = await upstream.text();
      const parsed = parseN8nChatStream(rawText);

      if (upstream.ok && parsed.reply) {
        return Response.json(
          { ok: true, reply: parsed.reply, source: 'n8n-rag' },
          { status: 200 }
        );
      }

      const fallbackReply = matchFaqFallback(message);
      return Response.json(
        {
          ok: true,
          reply: fallbackReply,
          source: 'faq-pdf-fallback',
          notice: parsed.error
            ? 'Live Hugging Face free-tier inference credits are currently exhausted, so this response was served from the fixed Farhan Store FAQ PDF.'
            : 'Live RAG upstream is warming up on free-tier credits, so this response was served from the fixed Farhan Store FAQ PDF.',
        },
        { status: 200 }
      );
    } catch {
      const fallbackReply = matchFaqFallback(message);
      return Response.json(
        {
          ok: true,
          reply: fallbackReply,
          source: 'faq-pdf-fallback',
          notice:
            'Live RAG workflow timed out on free-tier credits, so this response was served from the fixed Farhan Store FAQ PDF.',
        },
        { status: 200 }
      );
    }
  } catch (err) {
    console.error('POST /api/rag-chat error:', err);
    return Response.json(
      { ok: false, error: 'Unable to process RAG query right now.' },
      { status: 500 }
    );
  }
}
