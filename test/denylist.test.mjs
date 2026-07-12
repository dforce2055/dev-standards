import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAgent } from '../lib/denylist.mjs';

test('rechaza agentes de IA (author/committer/co-author)', () => {
  const agents = [
    'Cursor <cursoragent@cursor.com>',
    'cursoragent <cursoragent@cursor.com>',
    'Copilot <198982749+Copilot@users.noreply.github.com>',
    'Claude <noreply@anthropic.com>',
    'claude[bot] <x@example.com>',
    'Devin AI <devin@cognition.ai>',
    'Codeium <bot@codeium.com>',
    'Windsurf <x@windsurf.com>',
    'aider <aider@aider.chat>',
    'TabNine <x@tabnine.com>',
    'Cody <cody@sourcegraph.com>',
  ];
  for (const id of agents) assert.equal(isAgent(id), true, `debería bloquear: ${id}`);
});

test('permite humanos', () => {
  const humans = [
    'Diego Pérez <dperez2055@gmail.com>',
    'Matias Serres <matiaserres@gmail.com>',
    'ser.mati <matiaserres@gmail.com>',
    'Ana López <ana@empresa.com>',
  ];
  for (const id of humans) assert.equal(isAgent(id), false, `debería permitir: ${id}`);
});

test('permite infra bots (no son agentes de IA)', () => {
  const infra = [
    'dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>',
    'github-actions[bot] <github-actions[bot]@users.noreply.github.com>',
    'renovate[bot] <bot@renovateapp.com>',
    'mergify[bot] <bot@mergify.com>',
  ];
  for (const id of infra) assert.equal(isAgent(id), false, `debería permitir infra bot: ${id}`);
});
