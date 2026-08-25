#!/usr/bin/env node
// dsh-balance-lite one-command installer.
//
// Cross-platform (Windows / macOS / Linux). It:
//   1. locates the dsh profile (default: web)
//   2. copies this plugin into <profile>/plugins/dsh-balance-lite
//   3. registers it in <profile>/package.json (file: dependency + profile bundle)
//   4. optionally runs `pnpm install` in the profile directory
//
// Usage:
//   node scripts/install.mjs [--profile web] [--no-install]

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

function argValue(name, fallback) {
  const idx = process.argv.indexOf(name);
  if (idx !== -1 && process.argv[idx + 1] !== undefined) return process.argv[idx + 1];
  return process.env[fallback] || 'web';
}

const profile = argValue('--profile', 'DSH_PROFILE');
const install = !process.argv.includes('--no-install');
const dshHome = process.env.DSH_HOME ? path.resolve(process.env.DSH_HOME) : path.join(os.homedir(), '.dsh');
const profileDir = path.join(dshHome, 'profiles', profile);
const pluginName = 'dsh-balance-lite';
const pluginDir = path.join(profileDir, 'plugins', pluginName);
const manifestPath = path.join(profileDir, 'package.json');

console.log('[dsh-balance-lite] profile: ' + profile);
console.log('[dsh-balance-lite] dsh home: ' + dshHome);
console.log('[dsh-balance-lite] profile dir: ' + profileDir);

if (!fs.existsSync(profileDir)) {
  console.error('[dsh-balance-lite] profile directory does not exist: ' + profileDir);
  console.error('Create it first, e.g.:  dsh --profile ' + profile + ' --help');
  process.exit(1);
}

// 1. Copy plugin sources into the profile's plugins folder.
if (fs.existsSync(pluginDir) && fs.lstatSync(pluginDir).isSymbolicLink()) {
  fs.unlinkSync(pluginDir);
}
fs.mkdirSync(path.dirname(pluginDir), { recursive: true });
const filterPlugin = (src) => {
  const rel = src.replace(REPO_ROOT, '').replace(/^[\\/]+/, '');
  if (rel.startsWith('.git') || rel.startsWith('node_modules')) return false;
  return true;
};
fs.cpSync(REPO_ROOT, pluginDir, { recursive: true, force: true, filter: filterPlugin });
console.log('[dsh-balance-lite] copied plugin to: ' + pluginDir);

// 2. Register the plugin in the profile manifest.
let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
} catch (error) {
  console.error('[dsh-balance-lite] failed to read ' + manifestPath + ': ' + error.message);
  process.exit(1);
}
manifest.dependencies ||= {};
manifest.dependencies[pluginName] = 'file:./plugins/' + pluginName;

const bundles = (manifest.dsh && manifest.dsh.profile && manifest.dsh.profile.bundles) || [];
if (!Array.isArray(bundles)) {
  console.error('[dsh-balance-lite] dsh.profile.bundles must be an array.');
  process.exit(1);
}
if (!bundles.includes(pluginName)) {
  bundles.push(pluginName);
  manifest.dsh = manifest.dsh || {};
  manifest.dsh.profile = manifest.dsh.profile || {};
  manifest.dsh.profile.bundles = bundles;
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('[dsh-balance-lite] registered "' + pluginName + '" in ' + manifestPath);

// 3. Install package dependencies (pnpm) so file: deps and peer deps are linked.
if (install) {
  console.log('[dsh-balance-lite] running pnpm install in ' + profileDir + ' ...');
  const res = spawnSync('pnpm', ['install'], {
    cwd: profileDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    console.error('[dsh-balance-lite] pnpm install exited with code ' + res.status + '.');
    process.exit(res.status || 1);
  }
  console.log('[dsh-balance-lite] pnpm install done.');
} else {
  console.log('[dsh-balance-lite] skipped pnpm install (--no-install).');
}

// The host resolves the bundle from the profile's node_modules, so keep that
// copy in sync too (pnpm's file: dependency can be stale after content edits).
const nodeModulesPluginDir = path.join(profileDir, 'node_modules', pluginName);
if (fs.existsSync(nodeModulesPluginDir)) {
  if (fs.lstatSync(nodeModulesPluginDir).isSymbolicLink()) fs.unlinkSync(nodeModulesPluginDir);
  fs.cpSync(REPO_ROOT, nodeModulesPluginDir, { recursive: true, force: true, filter: filterPlugin });
  console.log('[dsh-balance-lite] synced plugin in node_modules: ' + nodeModulesPluginDir);
}

console.log('');
console.log('Done. Restart dsh web and hard-refresh the page (Ctrl+Shift+R / Cmd+Shift+R).');
