#!/usr/bin/env node
/**
 * n8n Account Migrator Helper CLI (No n8n REST API Key Required)
 * Designed for n8n Cloud plans without /api/v1 access (uses MCP + Google Drive + UI / Webhook verification):
 *  - --phase=prepare : Normalizes exported workflow JSONs in --backup-dir for clean n8n UI/MCP import
 *  - --phase=verify  : Verifies target /healthz, CORS OPTIONS preflights, and GET /webhook/sales-demo-sheet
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
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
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

function sanitizeWorkflowJson(wf) {
  return {
    name: wf.name,
    nodes: wf.nodes || [],
    connections: wf.connections || {},
    pinData: wf.pinData || {},
    settings: wf.settings || { executionOrder: 'v1' },
    meta: wf.meta || {},
    tags: Array.isArray(wf.tags) ? wf.tags : [],
  };
}

async function verifyTarget(targetUrl) {
  const base = targetUrl.replace(/\/+$/, '');
  const health = await fetch(`${base}/healthz`);
  console.log(`[verify] GET ${base}/healthz -> HTTP ${health.status}`);
  if (!health.ok) throw new Error(`Target /healthz failed with HTTP ${health.status}`);

  const webhookPaths = [
    'ai-automation-scope-inquiry',
    'website-contact-transmit',
    'whatsapp-wasender-sales',
    'sales-agent-web-demo',
    'medical-ai-assistant',
  ];
  for (const p of webhookPaths) {
    const opt = await fetch(`${base}/webhook/${p}`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://ai-portfolio-bice-iota.vercel.app',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    });
    console.log(`[verify] OPTIONS /webhook/${p} -> HTTP ${opt.status}`);
  }

  const sheet = await fetch(`${base}/webhook/sales-demo-sheet`);
  console.log(`[verify] GET /webhook/sales-demo-sheet -> HTTP ${sheet.status}`);
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const cwd = process.cwd();
  const envFromFile = {
    ...loadEnvFile(path.join(cwd, '.env')),
    ...loadEnvFile(path.join(cwd, '.env.migration')),
  };
  const cfg = (k) => process.env[k] || envFromFile[k] || '';

  const phase = String(args.phase || 'verify').toLowerCase();
  const targetUrl = String(args['target-url'] || cfg('TARGET_N8N_URL')).replace(/\/+$/, '');
  const backupDir = path.resolve(cwd, String(args['backup-dir'] || 'n8n-migration-backups'));

  if (phase === 'prepare') {
    if (!fs.existsSync(backupDir)) {
      console.error(`[prepare] Backup directory not found: ${backupDir}`);
      process.exit(1);
    }
    const files = fs.readdirSync(backupDir).filter((f) => f.endsWith('.json') && !f.startsWith('_'));
    for (const file of files) {
      const fullPath = path.join(backupDir, file);
      const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const clean = sanitizeWorkflowJson(raw);
      fs.writeFileSync(fullPath, JSON.stringify(clean, null, 2), 'utf8');
      console.log(`[prepare] Normalized ${file} (${clean.nodes.length} nodes)`);
    }
    return;
  }

  if (phase === 'verify') {
    if (!targetUrl) {
      console.error('Missing TARGET_N8N_URL (via --target-url or .env.migration).');
      process.exit(1);
    }
    await verifyTarget(targetUrl);
    return;
  }

  console.error(`Unknown phase "${phase}". Use --phase=prepare or --phase=verify.`);
  process.exit(1);
}

run().catch((err) => {
  console.error('[n8n-migrate] FAILED:', err.message);
  process.exit(1);
});
