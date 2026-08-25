#!/usr/bin/env node
// dsh-piggy-bank API commit & push.
//
// Uses the GitHub REST "Git Data API" (blobs -> tree -> commit -> ref) to
// create a commit on the remote branch from the current working-tree changes,
// then fetches and hard-resets the local repo onto that commit so local and
// remote stay in sync. This avoids shelling out to `git commit / git push`.
//
// Usage:
//   node scripts/api-push.mjs --message "feat: ..."
//
// Auth: GH_TOKEN / GITHUB_TOKEN env, or the password that `git credential
// fill` returns for https://github.com (works with git credential-manager).

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { encoding: 'utf8', ...opts });
  if (res.status !== 0) {
    throw new Error(`${cmd} ${args.join(' ')} failed: ${(res.stderr || res.stdout || '').trim()}`);
  }
  return (res.stdout || '').trim();
}

function argValue(name, fallback) {
  const idx = process.argv.indexOf(name);
  if (idx !== -1 && process.argv[idx + 1] !== undefined) return process.argv[idx + 1];
  return fallback;
}

function getToken() {
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  const out = spawnSync('git', ['credential', 'fill'], {
    input: 'protocol=https\nhost=github.com\n\n',
    encoding: 'utf8',
  });
  if (out.status !== 0) return null;
  const m = (out.stdout || '').match(/^password=(.*)$/m);
  return m ? m[1].trim() : null;
}

function parseOrigin(origin) {
  // https://github.com/owner/repo.git  or  git@github.com:owner/repo.git
  const m = origin.match(/github\.com[\/:]([^/\/]+)\/([^/\/]+?)(?:\.git)?$/);
  if (!m) throw new Error('unsupported origin: ' + origin);
  return { owner: m[1], repo: m[2].replace(/\.git$/, '') };
}

function changedFiles() {
  const modified = run('git', ['diff', '--name-only', '--diff-filter=ACMRTUXB']).split(/\r?\n/).filter(Boolean);
  const untracked = run('git', ['ls-files', '--others', '--exclude-standard']).split(/\r?\n/).filter(Boolean);
  return [...new Set([...modified, ...untracked])];
}

async function api(token, method, url, body) {
  const headers = {
    'Authorization': 'Bearer ' + token,
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'dsh-piggy-bank-api-push',
  };
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = null; }
  if (!res.ok) {
    const msg = json && json.message ? json.message : text || ('HTTP ' + res.status);
    throw new Error(`API ${method} ${url} failed: ${msg}`);
  }
  return json;
}

async function main() {
  const token = getToken();
  if (!token) throw new Error('no GitHub API token found (set GH_TOKEN/GITHUB_TOKEN or configure git credential helper)');

  const origin = run('git', ['config', '--get', 'remote.origin.url']);
  const { owner, repo } = parseOrigin(origin);
  const branch = argValue('--branch', 'main');
  const message = argValue('--message', 'chore: update dsh-piggy-bank');
  const base = 'https://api.github.com/repos/' + owner + '/' + repo;

  const ref = await api(token, 'GET', base + '/git/refs/heads/' + branch);
  const headSha = ref.object.sha;
  const headCommit = await api(token, 'GET', base + '/git/commits/' + headSha);
  const baseTree = headCommit.tree.sha;

  const files = changedFiles();
  if (!files.length) {
    console.log('[api-push] no working-tree changes to push');
    return;
  }

  const tree = [];
  for (const file of files) {
    const abs = path.resolve(file);
    if (fs.existsSync(abs)) {
      const content = fs.readFileSync(abs).toString('base64');
      const blob = await api(token, 'POST', base + '/git/blobs', { content, encoding: 'base64' });
      tree.push({ path: file, mode: '100644', type: 'blob', sha: blob.sha });
      console.log('[api-push] blob created for ' + file + ' (' + blob.sha.slice(0, 7) + ')');
    } else {
      tree.push({ path: file, mode: '100644', type: 'delete' });
      console.log('[api-push] deleting ' + file);
    }
  }

  const newTree = await api(token, 'POST', base + '/git/trees', { base_tree: baseTree, tree });
  const commit = await api(token, 'POST', base + '/git/commits', {
    message,
    tree: newTree.sha,
    parents: [headSha],
  });
  await api(token, 'PATCH', base + '/git/refs/heads/' + branch, { sha: commit.sha, force: false });

  console.log('[api-push] created commit ' + commit.sha.slice(0, 7) + ' and updated ' + branch);

  // Sync the local clone onto the API-created commit.
  run('git', ['fetch', 'origin']);
  run('git', ['reset', '--hard', 'origin/' + branch]);
  console.log('[api-push] local repo synced to origin/' + branch);
}

main().catch((error) => {
  console.error('[api-push] ' + (error && error.message ? error.message : error));
  process.exit(1);
});
