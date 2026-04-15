#!/usr/bin/env node
/**
 * Smoke check for /api/v1/version and /api/v1/readyz.
 * Run with the API already listening. Port matches backend/config.js (BACKEND_PORT, default 1357).
 */
const config = require('../config');

const port = config.port;
const host = '127.0.0.1';

async function fetchJson(path) {
  const res = await fetch(`http://${host}:${port}${path}`, {
    signal: AbortSignal.timeout(5000),
  });
  const text = await res.text();
  try {
    return { status: res.status, json: JSON.parse(text) };
  } catch {
    throw new Error(`Non-JSON response for ${path}: ${text.slice(0, 200)}`);
  }
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

async function main() {
  const { status: vStatus, json: v } = await fetchJson('/api/v1/version');
  assert(vStatus === 200, `version: expected 200, got ${vStatus}`);
  assert(v.name === 'eco-platform-api', `version.name: ${v.name}`);
  assert(v.version === '1.0.0', `version.version: expected 1.0.0, got ${v.version}`);
  assert(v.env === 'development', `version.env: expected development, got ${v.env}`);
  console.log('OK /api/v1/version', v);

  const { status: rStatus, json: r } = await fetchJson('/api/v1/readyz');
  assert(rStatus === 200, `readyz: expected 200, got ${rStatus}`);
  assert(r.status === 'ready', `readyz.status: ${r.status}`);
  assert(r.checks && r.checks.dataService && r.checks.dataService.status === 'ok', JSON.stringify(r));
  console.log('OK /api/v1/readyz', r);
}

main().catch((err) => {
  console.error('verify-health failed:', err.message);
  process.exit(1);
});
