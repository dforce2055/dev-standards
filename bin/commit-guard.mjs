#!/usr/bin/env node
// =============================================================================
// commit-guard · dev-standards · rechaza autoría/co-autoría de agentes de IA
// =============================================================================
// El código lo autora y revisa una persona. Este guard rechaza commits cuyo
// author, committer o Co-authored-by sea un agente de IA (ver lib/denylist.mjs).
//
// Uso:
//   commit-guard --pending <commit-msg-file>   # hook commit-msg (commit en curso)
//   commit-guard --range <base>..<head>        # CI (rango de commits del PR)
//
// Cero dependencias (Node >= 18). La lista de agentes vive en lib/denylist.mjs.
// =============================================================================

import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { isAgent } from '../lib/denylist.mjs';

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

function fail(identity, where) {
  console.error('');
  console.error('  ✗  Autoría de agente de IA detectada');
  console.error('  ───────────────────────────────');
  console.error(`     dónde:      ${where}`);
  console.error(`     identidad:  ${identity}`);
  console.error('');
  console.error('     El código lo autora y revisa una persona. No se aceptan');
  console.error('     commits con author, committer ni Co-authored-by de un agente de IA.');
  console.error('');
  console.error('     Si un agente te ayudó: revisá el cambio, apropiátelo y commiteá');
  console.error('     con tu identidad, sin el trailer del agente.');
  console.error('');
  process.exit(1);
}

// Quita el sufijo "<timestamp> <tz>" de `git var GIT_*_IDENT`.
const stripTime = (s) => s.trim().replace(/ \d+ [-+]\d+$/, '');

const mode = process.argv[2];

if (mode === '--pending') {
  const msgFile = process.argv[3];
  const found = [];
  try {
    found.push(['author', stripTime(git(['var', 'GIT_AUTHOR_IDENT']))]);
    found.push(['committer', stripTime(git(['var', 'GIT_COMMITTER_IDENT']))]);
  } catch {
    /* fuera de un repo git: nada que chequear */
  }
  if (msgFile && existsSync(msgFile)) {
    for (const line of readFileSync(msgFile, 'utf8').split('\n')) {
      const m = line.match(/^\s*co-authored-by:\s*(.+)$/i);
      if (m) found.push(['co-author', m[1].trim()]);
    }
  }
  for (const [where, id] of found) if (isAgent(id)) fail(id, where);
  process.exit(0);
}

if (mode === '--range') {
  const range = process.argv[3];
  if (!range) {
    console.error('uso: commit-guard --range <base>..<head>');
    process.exit(2);
  }
  const SEP = '%x1f';
  const fmt = `%H${SEP}%an <%ae>${SEP}%cn <%ce>${SEP}%(trailers:key=Co-authored-by,valueonly)`;
  let out = '';
  try {
    out = git(['log', '--no-merges', '-z', `--format=${fmt}`, range]);
  } catch {
    // rango inválido / historia inaccesible: no rompemos el CI por eso
    process.exit(0);
  }
  for (const rec of out.split('\0')) {
    if (!rec.trim()) continue;
    const [sha, author, committer, coauthors = ''] = rec.split('\x1f');
    const short = (sha || '').slice(0, 7);
    if (isAgent(author)) fail(author, `author de ${short}`);
    if (isAgent(committer)) fail(committer, `committer de ${short}`);
    for (const co of coauthors.split('\n')) {
      if (co.trim() && isAgent(co)) fail(co.trim(), `co-author de ${short}`);
    }
  }
  process.exit(0);
}

console.error('commit-guard — rechaza commits de agentes de IA');
console.error('uso:');
console.error('  commit-guard --pending <commit-msg-file>   # hook commit-msg');
console.error('  commit-guard --range <base>..<head>        # CI');
process.exit(2);
