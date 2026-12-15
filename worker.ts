import { GET as adminGet, POST as adminPost } from './api/admin';
import { POST as doctorChatPost } from './api/doctor-chat';
import { GET as demoSheetGet } from './api/demo-sheet';
import { POST as scopeInquiryPost } from './api/scope-inquiry';
import { POST as telemetryPost } from './api/telemetry';

interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  [key: string]: unknown;
}

function syncWorkerEnvToProcess(env: Env) {
  const g = globalThis as unknown as { process?: { env?: Record<string, string | undefined> } };
  if (!g.process) g.process = { env: {} };
  if (!g.process.env) g.process.env = {};
  for (const [key, val] of Object.entries(env)) {
    if (typeof val === 'string') {
      g.process.env[key] = val;
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    syncWorkerEnvToProcess(env);
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    if (path === '/api/admin') {
      if (method === 'GET') return adminGet(request);
      if (method === 'POST') return adminPost(request);
      return new Response('Method Not Allowed', { status: 405 });
    }
    if (path === '/api/doctor-chat') {
      if (method === 'POST') return doctorChatPost(request);
      return new Response('Method Not Allowed', { status: 405 });
    }
    if (path === '/api/demo-sheet') {
      if (method === 'GET') return demoSheetGet(request);
      return new Response('Method Not Allowed', { status: 405 });
    }
    if (path === '/api/scope-inquiry') {
      if (method === 'POST') return scopeInquiryPost(request);
      return new Response('Method Not Allowed', { status: 405 });
    }
    if (path === '/api/telemetry') {
      if (method === 'POST') return telemetryPost(request);
      return new Response('Method Not Allowed', { status: 405 });
    }

    return env.ASSETS.fetch(request);
  },
};
