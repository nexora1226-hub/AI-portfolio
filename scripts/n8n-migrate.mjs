#!/usr/bin/env node
/**
 * n8n Account Migrator CLI
 * Migrates workflows and credentials between n8n instances, verifies target
 * endpoints, and safely deletes source workflows/credentials only when
 * --confirm-delete-source is explicitly provided.
 */

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        args[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const next = argv[i + 1];
        if (next && !next.startsWith('--')) {
          args[a.slice(2)] = next;
          i++;
        } else {
          args[a.slice(2)] = true;
        }
      }
    } else {
      args._.push(a);
    }
  }
  return args;
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const k = line.slice(0, eq).trim();
    let v = line.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[k] = v;
  }
  return out;
}

async function n8nFetch(baseUrl, apiKey, endpoint, options = {}) {
  const url = `${baseUrl.replace(/\/+$/, '')}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'X-N8N-API-KEY': apiKey,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`${options.method || 'GET'} ${endpoint} -> HTTP ${res.status}: ${JSON.stringify(data)}`);
  }
  return data;
}

function sanitizeWorkflowForImport(wf, targetCredMap) {
  const nodes = (wf.nodes || []).map((n) => {
    const cloned = structuredClone(n);
    if (cloned.credentials && typeof cloned.credentials === 'object') {
      for (const [credType, credRef] of Object.entries(cloned.credentials)) {
        const match =
          targetCredMap.get(`${credType}::${credRef?.name || ''}`) ||
          targetCredMap.get(`${credType}::*`);
        if (match) {
          cloned.credentials[credType] = { id: match.id, name: match.name };
        }
      }
    }
    return cloned;
  });

  return {
    name: wf.name,
    nodes,
    connections: wf.connections || {},
    settings: wf.settings || { executionOrder: 'v1' },
    staticData: wf.staticData ?? null,
  };
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const cwd = process.cwd();
  const envFromFile = {
    ...loadEnvFile(path.join(cwd, '.env')),
    ...loadEnvFile(path.join(cwd, '.env.migration')),
  };
  const cfg = (k) => process.env[k] || envFromFile[k] || '';

  const phase = String(args.phase || 'all').toLowerCase();
  const dryRun = Boolean(args['dry-run']);
  const confirmDeleteSource = Boolean(args['confirm-delete-source']);

  const sourceUrl = String(args['source-url'] || cfg('SOURCE_N8N_URL')).replace(/\/+$/, '');
  const sourceKey = String(args['source-key'] || cfg('SOURCE_N8N_API_KEY'));
  const targetUrl = String(args['target-url'] || cfg('TARGET_N8N_URL')).replace(/\/+$/, '');
  const targetKey = String(args['target-key'] || cfg('TARGET_N8N_API_KEY'));
  const backupDir = path.resolve(cwd, String(args['backup-dir'] || 'n8n-migration-backups'));

  if (!sourceUrl || !sourceKey) {
    console.error('Missing SOURCE_N8N_URL or SOURCE_N8N_API_KEY (via flags or .env.migration).');
    process.exit(1);
  }
  if ((phase !== 'export' && phase !== 'cleanup') && (!targetUrl || !targetKey)) {
    console.error('Missing TARGET_N8N_URL or TARGET_N8N_API_KEY (via flags or .env.migration).');
    process.exit(1);
  }

  console.log(`[n8n-migrate] phase=${phase} dryRun=${dryRun} source=${sourceUrl} target=${targetUrl || '(none)'}`);

  // 1. EXPORT
  let sourceWorkflows = [];
  let sourceCredentials = [];
  if (['all', 'export', 'import', 'cleanup'].includes(phase)) {
    const wfRes = await n8nFetch(sourceUrl, sourceKey, '/api/v1/workflows?limit=250');
    sourceWorkflows = wfRes?.data || wfRes || [];
    const credRes = await n8nFetch(sourceUrl, sourceKey, '/api/v1/credentials?limit=250').catch(() => ({ data: [] }));
    sourceCredentials = credRes?.data || credRes || [];
    console.log(`[export] Found ${sourceWorkflows.length} workflows and ${sourceCredentials.length} credentials on source.`);

    if (!dryRun && ['all', 'export'].includes(phase)) {
      fs.mkdirSync(backupDir, { recursive: true });
      for (const wf of sourceWorkflows) {
        const safeName = `${wf.id}_${String(wf.name || 'workflow').replace(/[^a-zA-Z0-9_-]+/g, '_')}.json`;
        fs.writeFileSync(path.join(backupDir, safeName), JSON.stringify(wf, null, 2), 'utf8');
      }
      fs.writeFileSync(
        path.join(backupDir, '_credentials_metadata.json'),
        JSON.stringify(sourceCredentials, null, 2),
        'utf8'
      );
      console.log(`[export] Saved backup JSONs to ${backupDir}`);
    }
    if (phase === 'export') return;
  }

  // 2. PROVISION CREDENTIALS ON TARGET
  if (['all', 'provision', 'import'].includes(phase)) {
    const targetCredRes = await n8nFetch(targetUrl, targetKey, '/api/v1/credentials?limit=250').catch(() => ({ data: [] }));
    const targetCreds = targetCredRes?.data || targetCredRes || [];
    const hasType = (t) => targetCreds.some((c) => c.type === t);

    const toCreate = [];
    if (!hasType('openRouterApi') && cfg('OPENROUTER_API_KEY')) {
      toCreate.push({ name: 'OpenRouter account', type: 'openRouterApi', data: { apiKey: cfg('OPENROUTER_API_KEY') } });
    }
    if (!hasType('httpBearerAuth') && cfg('WASENDER_BEARER_TOKEN')) {
      toCreate.push({ name: 'Bearer Auth account', type: 'httpBearerAuth', data: { token: cfg('WASENDER_BEARER_TOKEN') } });
    }
    if (!hasType('gmailOAuth2') && cfg('GOOGLE_OAUTH_CLIENT_ID') && cfg('GOOGLE_OAUTH_CLIENT_SECRET')) {
      toCreate.push({
        name: 'Gmail account',
        type: 'gmailOAuth2',
        data: { clientId: cfg('GOOGLE_OAUTH_CLIENT_ID'), clientSecret: cfg('GOOGLE_OAUTH_CLIENT_SECRET') },
      });
    }
    if (!hasType('googleSheetsOAuth2Api') && cfg('GOOGLE_OAUTH_CLIENT_ID') && cfg('GOOGLE_OAUTH_CLIENT_SECRET')) {
      toCreate.push({
        name: 'Google Sheets account',
        type: 'googleSheetsOAuth2Api',
        data: { clientId: cfg('GOOGLE_OAUTH_CLIENT_ID'), clientSecret: cfg('GOOGLE_OAUTH_CLIENT_SECRET') },
      });
    }

    for (const item of toCreate) {
      if (dryRun) {
        console.log(`[provision][dry-run] Would create credential ${item.name} (${item.type})`);
      } else {
        const created = await n8nFetch(targetUrl, targetKey, '/api/v1/credentials', {
          method: 'POST',
          body: JSON.stringify(item),
        });
        console.log(`[provision] Created ${item.name} (${item.type}) -> id=${created?.id}`);
      }
    }

    const refreshed = dryRun
      ? targetCreds
      : ((await n8nFetch(targetUrl, targetKey, '/api/v1/credentials?limit=250').catch(() => ({ data: [] })))?.data || []);

    const missingOAuth = [];
    for (const reqType of ['gmailOAuth2', 'googleSheetsOAuth2Api']) {
      if (!refreshed.some((c) => c.type === reqType)) missingOAuth.push(reqType);
    }
    if (missingOAuth.length > 0) {
      console.log(
        `[provision] ACTION NEEDED: Connect OAuth2 in ${targetUrl} UI for: ${missingOAuth.join(', ')} (or set GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET in .env.migration, then click Connect in UI).`
      );
      if (phase === 'provision') return;
    }
    if (phase === 'provision') return;
  }

  // 3. IMPORT & ACTIVATE ON TARGET
  if (['all', 'import'].includes(phase)) {
    const targetCredRes = await n8nFetch(targetUrl, targetKey, '/api/v1/credentials?limit=250').catch(() => ({ data: [] }));
    const targetCreds = targetCredRes?.data || targetCredRes || [];
    const targetCredMap = new Map();
    for (const c of targetCreds) {
      targetCredMap.set(`${c.type}::${c.name}`, c);
      if (!targetCredMap.has(`${c.type}::*`)) targetCredMap.set(`${c.type}::*`, c);
    }

    const existingTargetWfs = (await n8nFetch(targetUrl, targetKey, '/api/v1/workflows?limit=250'))?.data || [];
    const existingByName = new Map(existingTargetWfs.map((w) => [w.name, w]));

    for (const wf of sourceWorkflows) {
      const payload = sanitizeWorkflowForImport(wf, targetCredMap);
      const existing = existingByName.get(wf.name);
      if (dryRun) {
        console.log(`[import][dry-run] Would ${existing ? 'update' : 'create'} "${wf.name}" (active=${wf.active})`);
        continue;
      }

      let saved;
      if (existing) {
        saved = await n8nFetch(targetUrl, targetKey, `/api/v1/workflows/${existing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        saved = await n8nFetch(targetUrl, targetKey, '/api/v1/workflows', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      const targetId = saved?.id || existing?.id;
      console.log(`[import] ${existing ? 'Updated' : 'Created'} "${wf.name}" -> id=${targetId}`);

      if (wf.active && targetId) {
        try {
          await n8nFetch(targetUrl, targetKey, `/api/v1/workflows/${targetId}/activate`, { method: 'POST' });
          console.log(`[import] Activated "${wf.name}" (${targetId})`);
        } catch (err) {
          console.warn(`[import] Could not activate "${wf.name}" (${targetId}): ${err.message}`);
        }
      }
    }
    if (phase === 'import') return;
  }

  // 4. VERIFY TARGET HEALTH
  if (['all', 'verify'].includes(phase)) {
    const healthRes = await fetch(`${targetUrl}/healthz`);
    console.log(`[verify] GET ${targetUrl}/healthz -> HTTP ${healthRes.status}`);
    if (!healthRes.ok) {
      throw new Error(`Target healthz failed with HTTP ${healthRes.status}`);
    }
    if (phase === 'verify') return;
  }

  // 5. CLEANUP SOURCE (GATED BY --confirm-delete-source)
  if (['all', 'cleanup'].includes(phase)) {
    console.log(`[cleanup] Source account: ${sourceUrl}`);
    console.log(`[cleanup] Workflows queued for deletion (${sourceWorkflows.length}):`);
    for (const wf of sourceWorkflows) console.log(`  - ${wf.id} | ${wf.name}`);
    console.log(`[cleanup] Credentials queued for deletion (${sourceCredentials.length}):`);
    for (const c of sourceCredentials) console.log(`  - ${c.id} | ${c.name} (${c.type})`);

    if (!confirmDeleteSource) {
      console.log('[cleanup] STOPPED: Pass --confirm-delete-source after final user confirmation to delete source workflows & credentials.');
      return;
    }
    if (dryRun) {
      console.log('[cleanup][dry-run] Would delete all listed source workflows and credentials.');
      return;
    }

    for (const wf of sourceWorkflows) {
      if (wf.active) {
        await n8nFetch(sourceUrl, sourceKey, `/api/v1/workflows/${wf.id}/deactivate`, { method: 'POST' }).catch(() => {});
      }
      await n8nFetch(sourceUrl, sourceKey, `/api/v1/workflows/${wf.id}`, { method: 'DELETE' });
      console.log(`[cleanup] Deleted source workflow ${wf.id} (${wf.name})`);
    }
    for (const c of sourceCredentials) {
      await n8nFetch(sourceUrl, sourceKey, `/api/v1/credentials/${c.id}`, { method: 'DELETE' });
      console.log(`[cleanup] Deleted source credential ${c.id} (${c.name})`);
    }
    console.log('[cleanup] Source account cleanup complete.');
  }
}

run().catch((err) => {
  console.error('[n8n-migrate] FAILED:', err.message);
  process.exit(1);
});
