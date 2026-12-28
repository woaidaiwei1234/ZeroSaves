#!/usr/bin/env node
/**
 * ZeroSaves Real Download Verifier
 * Verifies every raw save file (HTTP 200/206 + non-empty non-HTML payload)
 * and every GitHub ZIP archive (HTTP 200 + valid PK\x03\x04 ZIP header stream).
 *
 * Usage: npm run verify
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const saveFiles = [
  path.resolve(__dirname, '../src/data/saves.ts'),
  path.resolve(__dirname, '../src/data/saves-extra.ts'),
];
const content = saveFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

const zipMatches = [...content.matchAll(/directZipUrl:\s*'([^']+)'/g)].map((m) => ({
  kind: 'ZIP',
  url: m[1],
}));
const rawMatches = [...content.matchAll(/downloadUrl:\s*'([^']+)'/g)].map((m) => ({
  kind: 'RAW',
  url: m[1],
}));

const allUrls = [...rawMatches, ...zipMatches];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function checkOnce(item) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const headers = { 'User-Agent': 'ZeroSaves-Verifier/1.0' };
    if (item.kind === 'RAW') headers.Range = 'bytes=0-63';

    const res = await fetch(item.url, {
      method: 'GET',
      headers,
      redirect: 'follow',
      signal: controller.signal,
    });
    const okStatus = res.status === 200 || res.status === 206;
    if (!okStatus) {
      controller.abort();
      return { ...item, ok: false, status: res.status };
    }

    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) {
      controller.abort();
      return { ...item, ok: false, status: res.status, error: 'HTML instead of binary file' };
    }

    // Read only the first chunk to prove actual downloadable bytes without downloading multi-GB archives
    const reader = res.body?.getReader();
    let firstBytes = new Uint8Array(0);
    if (reader) {
      const { value } = await reader.read();
      if (value) firstBytes = value.slice(0, 16);
      await reader.cancel().catch(() => {});
    }

    if (firstBytes.length === 0) {
      return { ...item, ok: false, status: res.status, error: 'Empty stream' };
    }

    // Verify PKZIP magic header (0x50 0x4B) for ZIP archives
    if (item.kind === 'ZIP' && (firstBytes[0] !== 0x50 || firstBytes[1] !== 0x4b)) {
      return { ...item, ok: false, status: res.status, error: 'Not a valid ZIP stream' };
    }

    return { ...item, ok: true, status: res.status, sampleBytes: firstBytes.length };
  } catch (err) {
    return { ...item, ok: false, status: 0, error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

async function checkWithRetry(item) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await checkOnce(item);
    if (res.ok || res.status === 404) return res;
    await sleep(800 * (attempt + 1));
  }
  return checkOnce(item);
}

async function run() {
  console.log(
    `Verifying ${allUrls.length} direct downloads (${rawMatches.length} raw save files + ${zipMatches.length} ZIP archives)...\n`
  );
  const results = [];
  let idx = 0;
  const workers = Array.from({ length: 5 }, async () => {
    while (idx < allUrls.length) {
      const cur = idx++;
      results[cur] = await checkWithRetry(allUrls[cur]);
    }
  });
  await Promise.all(workers);

  const passed = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);

  for (const f of failed) {
    console.log(`[FAIL] (${f.kind}) HTTP ${f.status} ${f.error || ''} -> ${f.url}`);
  }
  console.log(
    `\nSummary: ${passed.length}/${results.length} direct downloads verified OK (valid binary/PKZIP streams, ${failed.length} failed).`
  );
  if (failed.length > 0) process.exitCode = 1;
}

run();
