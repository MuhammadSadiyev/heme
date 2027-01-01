import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const targetDir = path.join(repoRoot, 'target');
const shotDir = path.join(repoRoot, 'assets', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

const exeSuffix = process.platform === 'win32' ? '.exe' : '';
const saasBin = path.join(targetDir, `heme_saas${exeSuffix}`);
const uptimeBin = path.join(targetDir, `heme_uptime${exeSuffix}`);

for (const [bin, entry] of [
  [saasBin, 'examples/heme_saas'],
  [uptimeBin, 'examples/heme_uptime'],
]) {
  if (!fs.existsSync(bin)) {
    throw new Error(`Missing built binary: ${bin}. Build with \`blood build --release ${entry} -o ${bin}\`.`);
  }
}

function resolveLaunchOptions() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return { executablePath: process.env.CHROME_PATH, headless: true };
  }
  const winEdge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  if (process.platform === 'win32' && !process.env.CI && fs.existsSync(winEdge)) {
    return { executablePath: winEdge, headless: true };
  }
  const localPwRoot = process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'ms-playwright')
    : '';
  if (localPwRoot && fs.existsSync(localPwRoot)) {
    for (const entry of fs.readdirSync(localPwRoot)) {
      if (entry.startsWith('chromium-')) {
        const candidate = path.join(localPwRoot, entry, 'chrome-win', 'chrome.exe');
        if (fs.existsSync(candidate)) {
          return { executablePath: candidate, headless: true };
        }
      }
    }
  }
  return { headless: true };
}

async function waitForHealth(url, getLogs, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = '';
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return;
      lastErr = `HTTP ${res.status}`;
    } catch (err) {
      lastErr = String(err);
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url} (${lastErr})\nServer logs:\n${getLogs()}`);
}

function startServer(bin, env) {
  const child = spawn(bin, [], {
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stdout.on('data', (c) => { logs += c.toString(); });
  child.stderr.on('data', (c) => { logs += c.toString(); });
  return {
    child,
    getLogs: () => logs,
    stop: async () => {
      if (child.exitCode !== null || child.killed) return;
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          try { child.kill('SIGKILL'); } catch {}
          resolve();
        }, 3000);
        child.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
        try { child.kill(); } catch { clearTimeout(timer); resolve(); }
      });
    },
  };
}

async function attachGuards(page, label) {
  const errors = [];
  await page.addInitScript(() => {
    window.__hemeCspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__hemeCspViolations.push(`${e.violatedDirective}:${e.blockedURI}`);
    });
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${label}] console.error: ${msg.text()}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(`[${label}] HTTP ${res.status()}: ${res.url()}`);
  });
  page.on('pageerror', (err) => {
    errors.push(`[${label}] pageerror: ${err.message}`);
  });
  return {
    check: async (routeLabel) => {
      const csp = await page.evaluate(() => window.__hemeCspViolations || []);
      for (const v of csp) errors.push(`[${label}:${routeLabel}] CSP violation: ${v}`);
      assert.equal(errors.length, 0, `Browser errors on ${label} (${routeLabel}):\n${errors.join('\n')}`);
    },
  };
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'heme-e2e-'));
const saasDb = path.join(tmpDir, 'saas.db');
const uptimeDb = path.join(tmpDir, 'uptime.db');
const cookieSecret = crypto.randomBytes(32).toString('hex');

let browser;
try {
  browser = await chromium.launch(resolveLaunchOptions());

  // --- Showcase 1: heme_saas (authz, CSRF, admin bulk form, search+sort, exports, restart session survival) ---
  let savedCookieHeader = '';
  let saas = startServer(saasBin, { SAAS_DB: saasDb, SAAS_COOKIE_SECRET: cookieSecret });
  try {
    await waitForHealth('http://127.0.0.1:18100/healthz', saas.getLogs);

    // Unauthenticated access to admin/export/queues/mail must return 401
    for (const p of ['/admin/items', '/admin/items/export.csv', '/admin/items/export.xlsx', '/admin/queues', '/__heme/mail']) {
      const r = await fetch(`http://127.0.0.1:18100${p}`);
      assert.equal(r.status, 401, `Unauthenticated GET ${p} must return 401`);
    }

    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const guard = await attachGuards(page, 'heme_saas');

    await page.goto('http://127.0.0.1:18100/', { waitUntil: 'networkidle' });
    await guard.check('/');
    assert.match(await page.textContent('h1'), /heme SaaS Starter/);

    await page.fill('#auth-email', 'owner@acme.test');
    await page.fill('#auth-pw', 'correct horse battery staple');
    await page.click('#btn-register');
    await page.waitForFunction(() => document.getElementById('auth-msg')?.textContent?.startsWith('201 '), null, { timeout: 10000 });
    assert.match(await page.textContent('#auth-state'), /Signed in: owner@acme\.test/);
    assert.match(await page.textContent('#auth-msg'), /"role":"admin"/);

    await page.fill('#item-customer', 'Nordic Labs');
    await page.fill('#item-plan', 'Enterprise');
    await page.click('#btn-create-item');
    await page.waitForFunction(() => document.getElementById('item-msg')?.textContent?.startsWith('201 '), null, { timeout: 10000 });

    const cookies = await ctx.cookies('http://127.0.0.1:18100');
    savedCookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');

    // CSRF enforcement on logout without X-CSRF-Token
    const badLogoutRes = await fetch('http://127.0.0.1:18100/api/v1/auth/logout', {
      method: 'POST',
      headers: { Cookie: savedCookieHeader },
    });
    assert.equal(badLogoutRes.status, 403, 'logout without CSRF token must return 403');

    await page.screenshot({ path: path.join(shotDir, 'heme_saas.png'), fullPage: true });
    await guard.check('/ after actions');

    // Admin Studio + search with `+` decoding + sort combined
    await page.goto('http://127.0.0.1:18100/admin/items?q=Nordic+Labs&sort=customer', { waitUntil: 'networkidle' });
    const filteredBody = await page.textContent('body');
    assert.ok(filteredBody.includes('Nordic Labs'), 'decoded ?q=Nordic+Labs must match Nordic Labs');
    assert.ok(!filteredBody.includes('Toshkent Cloud'), 'filtered view must exclude unrelated rows');
    await guard.check('/admin/items?q=Nordic+Labs');

    // Bulk action HTML form ("Apply") must succeed via 303 redirect and update status to paused
    await page.locator('input[type="checkbox"][name="ids"]').first().check();
    await page.selectOption('select[name="action"]', 'pause');
    await page.click('button[type="submit"]:has-text("Apply")');
    await page.waitForURL('**/admin/items', { timeout: 10000 });
    assert.ok((await page.textContent('body')).includes('paused'), 'bulk pause form must update item status to paused');
    await guard.check('/admin/items after bulk Apply');

    const csvRes = await fetch('http://127.0.0.1:18100/admin/items/export.csv', { headers: { Cookie: savedCookieHeader } });
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes('Nordic Labs'), 'CSV export must include Nordic Labs');

    const xlsxRes = await fetch('http://127.0.0.1:18100/admin/items/export.xlsx', { headers: { Cookie: savedCookieHeader } });
    assert.equal(xlsxRes.status, 200);
    const xlsxBuf = Buffer.from(await xlsxRes.arrayBuffer());
    assert.equal(xlsxBuf[0], 0x50, 'XLSX must start with P');
    assert.equal(xlsxBuf[1], 0x4b, 'XLSX must start with K');

    await page.goto('http://127.0.0.1:18100/admin/queues', { waitUntil: 'networkidle' });
    assert.ok((await page.textContent('body')).includes('emails'), '/admin/queues must list emails queue');
    await guard.check('/admin/queues');

    await page.goto('http://127.0.0.1:18100/__heme/mail', { waitUntil: 'networkidle' });
    assert.ok((await page.textContent('body')).includes('owner@acme.test'), 'Dev Mailbox must contain welcome email');
    await guard.check('/__heme/mail');

    // Reload / to confirm real SQLite counts (including heme_mail_outbox) match DB
    await page.goto('http://127.0.0.1:18100/', { waitUntil: 'networkidle' });
    assert.ok((await page.textContent('#saas-item-count')).includes('4'), 'reloaded / must show 4 subscriptions');
    assert.ok((await page.textContent('#saas-job-count')).includes('1'), 'reloaded / must show 1 pending job');
    assert.ok((await page.textContent('#saas-mail-count')).includes('1'), 'reloaded / must show 1 outbox message from heme_mail_outbox');
    await guard.check('/ reloaded');

    // Verify /admin/items.xlsx alias + ?page= overflow guard
    const xlsxAliasRes = await fetch('http://127.0.0.1:18100/admin/items.xlsx', { headers: { Cookie: savedCookieHeader } });
    assert.equal(xlsxAliasRes.status, 200);
    const xlsxAliasBuf = Buffer.from(await xlsxAliasRes.arrayBuffer());
    assert.equal(xlsxAliasBuf[0], 0x50);
    assert.equal(xlsxAliasBuf[1], 0x4b);

    const overflowRes = await fetch('http://127.0.0.1:18100/admin/items?page=368934881474191034', { headers: { Cookie: savedCookieHeader } });
    assert.equal(overflowRes.status, 400, 'huge ?page= must return 400 without crashing server');

    // Second registered user must receive role "member" and get 403 on admin-only routes
    const memRegRes = await fetch('http://127.0.0.1:18100/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'member@acme.test', password: 'second user long passphrase' }),
    });
    assert.equal(memRegRes.status, 201);
    const memJson = await memRegRes.json();
    assert.equal(memJson.role, 'member', 'second user must be assigned member role');
    const memCookieHdr = (memRegRes.headers.getSetCookie?.() || []).map((s) => s.split(';')[0]).join('; ');
    for (const p of ['/admin/queues', '/__heme/mail', '/admin/items/export.csv']) {
      const r = await fetch(`http://127.0.0.1:18100${p}`, { headers: { Cookie: memCookieHdr } });
      assert.equal(r.status, 403, `member GET ${p} must return 403`);
    }

    await ctx.close();
  } catch (err) {
    err.message += `\nheme_saas logs:\n${saas.getLogs()}`;
    throw err;
  } finally {
    await saas.stop();
  }

  // Persistence check: restart heme_saas with same SAAS_DB + SAAS_COOKIE_SECRET -> session & data survive
  saas = startServer(saasBin, { SAAS_DB: saasDb, SAAS_COOKIE_SECRET: cookieSecret });
  try {
    await waitForHealth('http://127.0.0.1:18100/healthz', saas.getLogs);
    const meRes = await fetch('http://127.0.0.1:18100/api/v1/me', { headers: { Cookie: savedCookieHeader } });
    assert.equal(meRes.status, 200, 'authenticated session must survive restart with SAAS_COOKIE_SECRET');
    const csvRes = await fetch('http://127.0.0.1:18100/admin/items/export.csv', { headers: { Cookie: savedCookieHeader } });
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes('Nordic Labs') && csvText.includes('paused'), 'Nordic Labs (paused) must persist across restart');
  } finally {
    await saas.stop();
  }

  // --- Showcase 2: heme_uptime (CSRF + Content-Type, SSRF block, 2-fail threshold -> alert) ---
  const uptime = startServer(uptimeBin, { UPTIME_DB: uptimeDb });
  try {
    await waitForHealth('http://127.0.0.1:18101/healthz', uptime.getLogs);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const guard = await attachGuards(page, 'heme_uptime');

    await page.goto('http://127.0.0.1:18101/', { waitUntil: 'networkidle' });
    await guard.check('/');
    assert.match(await page.textContent('h1'), /heme Uptime Monitor/);

    const uCookies = await ctx.cookies('http://127.0.0.1:18101');
    const uCookieHdr = uCookies.map((c) => `${c.name}=${c.value}`).join('; ');
    const uCsrf = uCookies.find((c) => c.name === 'uptime_csrf')?.value || '';
    assert.ok(uCsrf.length >= 16, 'uptime_csrf cookie must be issued on GET /');

    // Enforce Content-Type: application/json (415) and CSRF (403)
    const badCtRes = await fetch('http://127.0.0.1:18101/api/v1/monitors', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain', Cookie: uCookieHdr, 'X-CSRF-Token': uCsrf },
      body: JSON.stringify({ name: 'BadCT', target_url: 'https://badct.example.com' }),
    });
    assert.equal(badCtRes.status, 415, 'non-JSON Content-Type must return 415');

    const badCsrfRes = await fetch('http://127.0.0.1:18101/api/v1/monitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: uCookieHdr },
      body: JSON.stringify({ name: 'NoCSRF', target_url: 'https://nocsrf.example.com' }),
    });
    assert.equal(badCsrfRes.status, 403, 'missing X-CSRF-Token must return 403');

    // SSRF guard rejects AWS metadata URL
    const ssrfRes = await fetch('http://127.0.0.1:18101/api/v1/monitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: uCookieHdr, 'X-CSRF-Token': uCsrf },
      body: JSON.stringify({ name: 'Meta', target_url: 'http://169.254.169.254/latest/meta-data', max_retries: 2 }),
    });
    assert.equal(ssrfRes.status, 422, 'SSRF metadata URL must be rejected with 422');

    const beforePending = Number((await (await fetch('http://127.0.0.1:18101/api/v1/alerts/stats')).json()).pending);

    await page.fill('#mon-name', 'Billing API');
    await page.fill('#mon-url', 'https://billing.example.com/healthz');
    await page.click('#btn-add-mon');
    await page.waitForFunction(() => document.getElementById('monitors-body')?.textContent?.includes('Billing API'), null, { timeout: 10000 });
    await guard.check('/ after add monitor');

    // With max_retries=2: 1st fail -> pending (no alert), 2nd fail -> down (+1 alert)
    const billingRow = page.locator('#monitors-body tr', { hasText: 'Billing API' });
    await billingRow.locator('button.chk-btn', { hasText: 'Fail' }).click();
    await page.waitForFunction(() => {
      const row = Array.from(document.querySelectorAll('#monitors-body tr')).find((r) => r.textContent?.includes('Billing API'));
      return row?.querySelector('span.heme-badge')?.textContent?.trim() === 'pending';
    }, null, { timeout: 10000 });
    await billingRow.locator('button.chk-btn', { hasText: 'Fail' }).click();
    await page.waitForFunction(() => {
      const row = Array.from(document.querySelectorAll('#monitors-body tr')).find((r) => r.textContent?.includes('Billing API'));
      return row?.querySelector('span.heme-badge')?.textContent?.trim() === 'down';
    }, null, { timeout: 10000 });

    const afterPending = Number((await (await fetch('http://127.0.0.1:18101/api/v1/alerts/stats')).json()).pending);
    assert.equal(afterPending, beforePending + 1, 'two consecutive failures must enqueue 1 alert job');

    await page.screenshot({ path: path.join(shotDir, 'heme_uptime.png'), fullPage: true });
    await guard.check('/ after fail probes');

    await page.goto('http://127.0.0.1:18101/admin/queues', { waitUntil: 'networkidle' });
    assert.ok((await page.textContent('body')).includes('alerts'), '/admin/queues must list alerts queue');
    await guard.check('/admin/queues');

    await ctx.close();
  } catch (err) {
    err.message += `\nheme_uptime logs:\n${uptime.getLogs()}`;
    throw err;
  } finally {
    await uptime.stop();
  }

  console.log('PASS: Playwright smoke tests verified heme_saas & heme_uptime (0 console/page/CSP errors, authz 401, CSRF 403, 415, SSRF 422, bulk form, search+sort, persistence, exports, alerts).');
} finally {
  if (browser) await browser.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
