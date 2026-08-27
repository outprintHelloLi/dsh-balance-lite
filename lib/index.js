// dsh-piggy-bank — host face (official DeepSeek balance only).
//
// Query points (per user request):
//   * Every conversation turn end (session/event "turn/end") -> refresh balance.
//   * First status call (e.g. first page load) -> refresh balance.
// No local token/pricing accounting — DeepSeek has no official daily usage/cost
// endpoint, so those are intentionally removed.

import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import z from '@deepseek-ai/schemastery';
import { installSettingsSection, settingsNamespace } from '@deepseek-ai/dsh-settings';

const inject = ['webServer', 'credentials'];

const NS = settingsNamespace('dsh-piggy-bank');
const DEFAULT_POLL_INTERVAL_SEC = 30;

// User-editable settings published to the browser Plugin settings page.
const Config = z.object({
  pollIntervalSec: z.number().step(1).min(5).max(600).default(DEFAULT_POLL_INTERVAL_SEC),
  piggyStyle: z.string().default('cartoon'),
});

const DS_HOME = path.join(os.homedir(), '.dsh');
const STATUS_PATH = path.join(DS_HOME, 'piggy-bank-status.json');
const ASSETS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const ICON_IDS = ['cartoon', 'whale', 'dragon', 'ceramic'];
const ICON_BUFFERS = Object.fromEntries(
  ICON_IDS.map((id) => [id, fs.readFileSync(path.join(ASSETS_DIR, id + '.png'))]),
);

function writeJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(payload);
}

function isLoopbackHostname(hostname) {
  if (hostname === 'localhost' || hostname === '::1' || hostname === '[::1]') return true;
  const parts = hostname.split('.');
  if (parts.length !== 4 || parts[0] !== '127') return false;
  return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255);
}

function isTrusted(req) {
  const host = req.headers.host;
  if (!host) return false;
  const hostname = host.split(':')[0];
  if (!isLoopbackHostname(hostname)) return false;
  if (req.headers['sec-fetch-site'] === 'cross-site') return false;
  const origin = req.headers.origin;
  if (origin === undefined) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function balanceInfosText(balance) {
  if (!balance) return '—';
  const infos = Array.isArray(balance.balance_infos) ? balance.balance_infos : [];
  const parts = infos.map((info) => {
    const sym = info.currency === 'CNY' ? '¥' : info.currency === 'USD' ? '$' : info.currency === 'EUR' ? '€' : (info.currency || '') + ' ';
    const n = Number(info.total_balance);
    return (info.currency || '') + ' ' + sym + (n === n ? n.toFixed(2) : String(info.total_balance));
  });
  return parts.length ? parts.join(' · ') : '—';
}

export function apply(ctx, config) {
  const credentials = ctx.credentials;

  // Settings are layered: the composition row is the base, the user document
  // (written from the browser plugin-config card) overrides it, and schema
  // defaults fill any gap. current() always returns the authoritative value.
  let current = () => (config && typeof config === 'object' ? config : {});
  installSettingsSection(ctx, NS, Config, current(), {
    setSource: (source) => {
      current = source;
    },
    onChange: () => {},
  });

  let lastBalance = { balance: null, error: null };
  let lastStatus = null;
  let lastUpdated = null;

  async function queryDeepSeekBalance() {
    let resolved;
    try {
      resolved = await credentials.resolve('DEEPSEEK_API_KEY');
    } catch {
      return { ok: false, error: '读取凭据失败' };
    }
    if (!resolved || !resolved.value) return { ok: false, error: '未配置 DEEPSEEK_API_KEY' };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://api.deepseek.com/user/balance', {
        method: 'GET',
        headers: {
          Authorization: 'Bearer ' + resolved.value,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      const text = await response.text();
      if (!response.ok) {
        return { ok: false, error: 'HTTP ' + response.status + (text ? ': ' + text.slice(0, 200) : '') };
      }
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        return { ok: false, error: '响应不是合法 JSON' };
      }
      return { ok: true, body };
    } catch (error) {
      if (error && error.name === 'AbortError') return { ok: false, error: '请求超时' };
      return { ok: false, error: (error && error.message) ? error.message : '网络错误' };
    } finally {
      clearTimeout(timer);
    }
  }

  async function queryBalance() {
    // No cache: every call hits the official endpoint for a fresh balance.
    const result = await queryDeepSeekBalance();
    lastBalance = { balance: result.ok ? result.body : null, error: result.ok ? null : result.error };
    lastUpdated = new Date().toISOString();
    return result;
  }

  function getStatus() {
    return {
      ok: true,
      updatedAt: lastUpdated,
      balance: lastBalance.balance,
      balanceError: lastBalance.error,
      pollIntervalSec: current().pollIntervalSec ?? DEFAULT_POLL_INTERVAL_SEC,
    };
  }

  function saveStatus(status) {
    try {
      fs.mkdirSync(DS_HOME, { recursive: true });
      fs.writeFileSync(STATUS_PATH, JSON.stringify(status, null, 2));
    } catch (e) {
      console.error('dsh-piggy-bank: save status failed', e && e.message ? e.message : e);
    }
  }

  async function refresh() {
    await queryBalance();
    lastStatus = getStatus();
    saveStatus(lastStatus);
    const balanceText = lastBalance.balance
      ? '余额 ' + balanceInfosText(lastBalance.balance)
      : '余额不可用' + (lastBalance.error ? ' (' + lastBalance.error + ')' : '');
    console.log('[dsh-piggy-bank] ' + balanceText);
  }

  // On every conversation turn end, query the official balance once.
  ctx.on('session/event', (session, event) => {
    if (!event || event.type !== 'turn/end') return;
    refresh().catch((error) => console.error('dsh-piggy-bank: refresh failed', error));
  });

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/dsh-piggy-bank/status',
        handler: async (req, res) => {
          if (!isTrusted(req)) {
            writeJson(res, 403, { ok: false, error: 'forbidden' });
            return;
          }
          try {
            // Ensure a fresh-enough balance on first page load (5-minute cache).
            await queryBalance();
            writeJson(res, 200, getStatus());
          } catch (error) {
            writeJson(res, 500, { ok: false, error: error && error.message ? error.message : String(error) });
          }
        },
      }),
    'dsh-piggy-bank: /dsh-piggy-bank/status route',
  );

  for (const id of ICON_IDS) {
    ctx.effect(
      () =>
        ctx.webServer.register({
          kind: 'exact',
          path: '/dsh-piggy-bank/icon/' + id + '.png',
          handler: (_req, res) => {
            const data = ICON_BUFFERS[id];
            res.writeHead(200, {
              'content-type': 'image/png',
              'cache-control': 'public, max-age=31536000, immutable',
              'content-length': data.length,
            });
            res.end(data);
          },
        }),
      'dsh-piggy-bank: /dsh-piggy-bank/icon/' + id + '.png route',
    );
  }
}

export { inject };
