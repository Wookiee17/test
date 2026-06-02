#!/usr/bin/env node
/**
 * jira-fetch.mjs — Fetches a Jira ticket + all inline media + attachments + comment media.
 *
 * Usage:
 *   node tests/runners/jira-fetch.mjs SAL-332
 *   node tests/runners/jira-fetch.mjs SAL-332 --refresh   # force re-download even if cached
 *
 * Outputs to tests/tickets/SAL-XXX/:
 *   ticket.json        raw Jira API response
 *   description.md     ADF → markdown with local asset references
 *   assets/            all binary media files
 *   assets/manifest.json
 */

import { readFile, writeFile, mkdir, rename, rm, readdir, copyFile } from 'node:fs/promises';
import { existsSync, createWriteStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TICKETS_DIR = path.join(REPO_ROOT, 'tests', 'tickets');

// ── env loading ──────────────────────────────────────────────────────────────

function loadJiraEnv() {
  const envPath = 'C:\\Users\\subir\\.claude\\jira.env';
  if (existsSync(envPath)) {
    const raw = readFileSync(envPath, 'utf-8');
    for (const line of raw.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      const key = t.slice(0, eq).trim();
      const val = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = val;
    }
  }
  const base = process.env.JIRA_BASE_URL?.replace(/\/$/, '');
  const email = process.env.JIRA_EMAIL;
  const token = process.env.JIRA_TOKEN ?? process.env.JIRA_API_TOKEN;
  if (!base || !email || !token) {
    throw new Error('[jira-fetch] Missing JIRA_BASE_URL, JIRA_EMAIL, or JIRA_TOKEN');
  }
  return { base, authHeader: 'Basic ' + Buffer.from(`${email}:${token}`).toString('base64') };
}

// need sync version for env loading before top-level await
import { readFileSync } from 'node:fs';

// ── HTTP helpers ──────────────────────────────────────────────────────────────

async function jiraGet(url, authHeader, asBuffer = false) {
  const res = await fetch(url, {
    headers: { Authorization: authHeader, Accept: 'application/json' },
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`[jira-fetch] GET ${url} → ${res.status}: ${await res.text()}`);
  }
  return asBuffer ? Buffer.from(await res.arrayBuffer()) : await res.json();
}

async function downloadMedia(url, authHeader, destPath) {
  // First attempt: fetch with auth (Jira REST — may 302 to CDN)
  const res = await fetch(url, {
    headers: { Authorization: authHeader },
    redirect: 'manual',
  });

  let finalRes;
  if (res.status === 302 || res.status === 301 || res.status === 307) {
    const location = res.headers.get('location');
    if (!location) throw new Error(`[jira-fetch] Redirect with no Location header: ${url}`);
    finalRes = await fetch(location, { redirect: 'follow' });
  } else if (res.ok) {
    finalRes = res;
  } else {
    throw new Error(`[jira-fetch] Media download failed (${res.status}): ${url}`);
  }

  if (!finalRes.ok) {
    throw new Error(`[jira-fetch] CDN download failed (${finalRes.status}): ${url}`);
  }

  const buf = await finalRes.arrayBuffer();
  await writeFile(destPath, Buffer.from(buf));
}

// ── ADF walker ────────────────────────────────────────────────────────────────

function walkAdf(node, visitor) {
  visitor(node);
  if (Array.isArray(node.content)) {
    for (const child of node.content) {
      walkAdf(child, visitor);
    }
  }
}

function collectMediaIds(adfRoot) {
  const mediaNodes = [];
  if (!adfRoot) return mediaNodes;
  walkAdf(adfRoot, (node) => {
    if (node.type === 'media' || node.type === 'mediaSingle') {
      if (node.attrs?.id) mediaNodes.push({ id: node.attrs.id, attrs: node.attrs });
    }
    if (node.type === 'mediaSingle' && Array.isArray(node.content)) {
      for (const child of node.content) {
        if (child.type === 'media' && child.attrs?.id) {
          mediaNodes.push({ id: child.attrs.id, attrs: child.attrs });
        }
      }
    }
  });
  return mediaNodes;
}

// ── ADF → Markdown ────────────────────────────────────────────────────────────

function adfToMarkdown(node, assetMap, depth = 0) {
  if (!node) return '';

  switch (node.type) {
    case 'doc':
      return (node.content ?? []).map((c) => adfToMarkdown(c, assetMap, depth)).join('\n');

    case 'paragraph':
      return (node.content ?? []).map((c) => adfToMarkdown(c, assetMap, depth)).join('') + '\n';

    case 'heading': {
      const level = node.attrs?.level ?? 1;
      const text = (node.content ?? []).map((c) => adfToMarkdown(c, assetMap, depth)).join('');
      return '#'.repeat(level) + ' ' + text + '\n';
    }

    case 'text': {
      let t = node.text ?? '';
      const marks = node.marks ?? [];
      for (const mark of marks) {
        if (mark.type === 'strong') t = `**${t}**`;
        else if (mark.type === 'em') t = `_${t}_`;
        else if (mark.type === 'code') t = `\`${t}\``;
        else if (mark.type === 'link') t = `[${t}](${mark.attrs?.href ?? ''})`;
        else if (mark.type === 'strike') t = `~~${t}~~`;
      }
      return t;
    }

    case 'bulletList':
      return (node.content ?? []).map((c) => adfToMarkdown(c, assetMap, depth + 1)).join('');

    case 'orderedList':
      return (node.content ?? []).map((c, i) => {
        const inner = (c.content ?? []).map((x) => adfToMarkdown(x, assetMap, depth)).join('').trim();
        return `${i + 1}. ${inner}\n`;
      }).join('');

    case 'listItem': {
      const inner = (node.content ?? []).map((c) => adfToMarkdown(c, assetMap, depth)).join('').trim();
      return '  '.repeat(Math.max(0, depth - 1)) + '- ' + inner + '\n';
    }

    case 'codeBlock': {
      const lang = node.attrs?.language ?? '';
      const code = (node.content ?? []).map((c) => c.text ?? '').join('');
      return `\`\`\`${lang}\n${code}\n\`\`\`\n`;
    }

    case 'blockquote':
      return (node.content ?? []).map((c) => '> ' + adfToMarkdown(c, assetMap, depth)).join('');

    case 'hardBreak':
      return '  \n';

    case 'rule':
      return '---\n';

    case 'media':
    case 'mediaSingle': {
      const mediaNode = node.type === 'mediaSingle'
        ? (node.content ?? []).find((c) => c.type === 'media')
        : node;
      if (!mediaNode) return '';
      const id = mediaNode.attrs?.id;
      const localPath = id ? assetMap.get(id) : null;
      if (localPath) return `![](${localPath})\n`;
      return `<!-- media:${id} (download failed) -->\n`;
    }

    case 'table': {
      const rows = (node.content ?? []).filter((r) => r.type === 'tableRow');
      if (!rows.length) return '';
      const renderedRows = rows.map((row) =>
        '| ' + (row.content ?? []).map((cell) =>
          (cell.content ?? []).map((c) => adfToMarkdown(c, assetMap, depth)).join('').trim()
        ).join(' | ') + ' |'
      );
      const header = renderedRows[0];
      const sep = '| ' + (rows[0].content ?? []).map(() => '---').join(' | ') + ' |';
      return [header, sep, ...renderedRows.slice(1)].join('\n') + '\n';
    }

    case 'inlineCard':
    case 'blockCard': {
      const url = node.attrs?.url ?? '';
      return `[${url}](${url})`;
    }

    default:
      return (node.content ?? []).map((c) => adfToMarkdown(c, assetMap, depth)).join('');
  }
}

// ── main fetch logic ──────────────────────────────────────────────────────────

export async function fetchTicket(ticketId, opts = {}) {
  const { base, authHeader } = loadJiraEnv();
  const ticketDir = path.join(TICKETS_DIR, ticketId);
  const assetsDir = path.join(ticketDir, 'assets');
  const previousDir = path.join(assetsDir, '.previous');
  const ticketJsonPath = path.join(ticketDir, 'ticket.json');
  const descMdPath = path.join(ticketDir, 'description.md');
  const manifestPath = path.join(assetsDir, 'manifest.json');

  await mkdir(assetsDir, { recursive: true });

  // skip if already fetched and --refresh not passed
  if (!opts.refresh && existsSync(ticketJsonPath)) {
    console.log(`[jira-fetch] ${ticketId} already fetched — skipping (pass --refresh to re-download)`);
    return JSON.parse(await readFile(ticketJsonPath, 'utf-8'));
  }

  // --refresh path: snapshot current assets into .previous/ so a bad upload from a
  // designer or a wrong-ticket re-fetch is recoverable without git archaeology.
  // We move every top-level entry of assets/ (except .previous itself) into a freshly
  // recreated .previous/. After download, we'll diff old vs new manifest and print a
  // summary. The downloader treats assets/ as empty, so files are re-fetched in full.
  let previousManifest = null;
  if (opts.refresh && existsSync(manifestPath)) {
    try {
      previousManifest = JSON.parse(await readFile(manifestPath, 'utf-8'));
    } catch { previousManifest = null; }

    // wipe and recreate .previous/ then move everything else into it
    if (existsSync(previousDir)) {
      await rm(previousDir, { recursive: true, force: true });
    }
    await mkdir(previousDir, { recursive: true });

    for (const entry of await readdir(assetsDir, { withFileTypes: true })) {
      if (entry.name === '.previous') continue;
      const src = path.join(assetsDir, entry.name);
      const dst = path.join(previousDir, entry.name);
      try {
        await rename(src, dst);
      } catch {
        // cross-device or locked file — fall back to copy + remove
        await copyFile(src, dst);
        await rm(src, { force: true });
      }
    }
    console.log(`[jira-fetch] [refresh] Snapshotted ${previousManifest?.length ?? 0} prior asset(s) → assets/.previous/`);
  }

  console.log(`[jira-fetch] Fetching ${ticketId}…`);
  const issue = await jiraGet(
    `${base}/rest/api/3/issue/${ticketId}?expand=renderedFields`,
    authHeader
  );

  await writeFile(ticketJsonPath, JSON.stringify(issue, null, 2), 'utf-8');
  console.log(`[jira-fetch] ✓ ticket.json`);

  // collect all media IDs
  const manifest = [];
  const assetMap = new Map(); // mediaId → relative path
  let assetCounter = 1;

  async function downloadAndRegister(mediaId, originalName, source, mimeType) {
    const ext = originalName ? path.extname(originalName) : guessExt(mimeType);
    const safeName = originalName
      ? originalName.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase()
      : `asset-${assetCounter}${ext}`;
    const localPath = path.join(assetsDir, safeName);
    const relPath = `assets/${safeName}`;

    if (!existsSync(localPath)) {
      const url = `${base}/rest/api/3/attachment/content/${mediaId}`;
      try {
        await downloadMedia(url, authHeader, localPath);
        console.log(`[jira-fetch]   ↓ ${safeName} (${source})`);
      } catch (err) {
        console.warn(`[jira-fetch]   ✗ ${safeName}: ${err.message}`);
        assetCounter++;
        return null;
      }
    }

    assetMap.set(mediaId, relPath);
    manifest.push({ mediaId, originalName: originalName ?? '', mimeType: mimeType ?? '', localPath: relPath, source });
    assetCounter++;
    return relPath;
  }

  // 1. Inline media from description ADF
  const descAdf = issue.fields?.description;
  const descMediaNodes = collectMediaIds(descAdf);
  for (const { id, attrs } of descMediaNodes) {
    await downloadAndRegister(id, attrs?.alt ?? '', 'description', attrs?.mediaType ?? 'image');
  }

  // 2. File attachments
  const attachments = issue.fields?.attachment ?? [];
  for (const att of attachments) {
    const mediaId = att.id;
    const originalName = att.filename;
    const mimeType = att.mimeType;
    const url = att.content;
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const localPath = path.join(assetsDir, safeName);
    const relPath = `assets/${safeName}`;
    if (!existsSync(localPath)) {
      try {
        await downloadMedia(url, authHeader, localPath);
        console.log(`[jira-fetch]   ↓ ${safeName} (attachment)`);
      } catch (err) {
        console.warn(`[jira-fetch]   ✗ ${safeName}: ${err.message}`);
        continue;
      }
    }
    assetMap.set(mediaId, relPath);
    manifest.push({ mediaId, originalName, mimeType, localPath: relPath, source: 'attachment' });
  }

  // 3. Comment media
  try {
    const comments = await jiraGet(
      `${base}/rest/api/3/issue/${ticketId}/comment?maxResults=50`,
      authHeader
    );
    for (const comment of comments.comments ?? []) {
      const mediaNodes = collectMediaIds(comment.body);
      for (const { id, attrs } of mediaNodes) {
        await downloadAndRegister(id, attrs?.alt ?? '', 'comment', attrs?.mediaType ?? 'image');
      }
    }
  } catch (err) {
    console.warn(`[jira-fetch]   ⚠ Could not fetch comments: ${err.message}`);
  }

  await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`[jira-fetch] ✓ assets/manifest.json (${manifest.length} assets)`);

  // After a --refresh, diff prev vs new and print a summary so the operator can spot
  // a bad upload (e.g. a screenshot replaced with the wrong image) before tests rerun.
  if (opts.refresh && Array.isArray(previousManifest)) {
    const diff = diffManifests(previousManifest, manifest);
    const total = diff.added.length + diff.removed.length + diff.changed.length;
    if (total === 0) {
      console.log(`[jira-fetch] [refresh] No asset changes vs prior manifest (${manifest.length} unchanged).`);
    } else {
      console.log(
        `[jira-fetch] [refresh] Asset diff: ` +
        `${diff.added.length} added, ${diff.removed.length} removed, ${diff.changed.length} changed, ${diff.unchanged.length} unchanged`
      );
      for (const a of diff.added)   console.log(`[jira-fetch]   + ${a}`);
      for (const r of diff.removed) console.log(`[jira-fetch]   - ${r}`);
      for (const c of diff.changed) console.log(`[jira-fetch]   ~ ${c}`);
      console.log(`[jira-fetch] [refresh] Prior assets retained at assets/.previous/ — delete manually once verified.`);
    }
  }

  // 4. Convert description ADF → markdown
  const markdown = descAdf ? adfToMarkdown(descAdf, assetMap) : '_(no description)_';
  const header = `# ${issue.fields?.summary ?? ticketId}\n\n` +
    `**Status:** ${issue.fields?.status?.name ?? 'Unknown'} · ` +
    `**Type:** ${issue.fields?.issuetype?.name ?? 'Unknown'}\n\n---\n\n`;
  await writeFile(descMdPath, header + markdown, 'utf-8');
  console.log(`[jira-fetch] ✓ description.md`);

  return issue;
}

function diffManifests(prev, next) {
  const prevByPath = new Map(prev.map((e) => [e.localPath, e]));
  const nextByPath = new Map(next.map((e) => [e.localPath, e]));
  const added = [];
  const removed = [];
  const changed = [];
  const unchanged = [];
  for (const [p, n] of nextByPath) {
    const old = prevByPath.get(p);
    if (!old) {
      added.push(p);
    } else if (old.mediaId !== n.mediaId) {
      // Same filename, different Jira media ID — designer overwrote the asset.
      changed.push(p);
    } else {
      unchanged.push(p);
    }
  }
  for (const p of prevByPath.keys()) {
    if (!nextByPath.has(p)) removed.push(p);
  }
  return { added, removed, changed, unchanged };
}

function guessExt(mimeType) {
  const map = {
    'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif',
    'image/webp': '.webp', 'image/svg+xml': '.svg',
    'application/pdf': '.pdf', 'text/plain': '.txt',
  };
  return map[mimeType] ?? '.bin';
}

// ── CLI entry ─────────────────────────────────────────────────────────────────

const isMain = process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const args = process.argv.slice(2);
  const ticketId = args.find((a) => /^SAL-\d+$/i.test(a));
  const refresh = args.includes('--refresh');

  if (!ticketId) {
    console.error('Usage: node tests/runners/jira-fetch.mjs SAL-XXX [--refresh]');
    process.exit(1);
  }

  try {
    await fetchTicket(ticketId, { refresh });
    console.log(`\n[jira-fetch] Done — tickets/${ticketId}/ is ready`);
  } catch (err) {
    console.error(`[jira-fetch] FAILED: ${err.message}`);
    process.exit(1);
  }
}
