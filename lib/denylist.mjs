// =============================================================================
// denylist · dev-standards · identidades de agentes de IA a rechazar
// =============================================================================
// FUENTE ÚNICA de verdad. Editá SOLO acá y todos los repos que consuman el
// paquete reciben el cambio al reinstalar.
//
// Política (acordada): se bloquean AGENTES DE IA como author/committer/co-author.
// Los INFRA BOTS (dependabot, github-actions, renovate, mergify) PASAN — por eso
// NO matcheamos el genérico "[bot]".
//
// Se matchea contra la identidad completa "Nombre <email>", case-insensitive.
// Preferimos dominios de email o handles de bot antes que nombres genéricos,
// para no chocar con una persona real (p. ej. alguien llamado "Claude").
// =============================================================================

const PATTERNS = [
  // Cursor (background agent)
  'cursor(agent)?', '@cursor\\.com',
  // GitHub Copilot (copilot-swe-agent, etc.)
  'copilot',
  // Claude / Claude Code — por dominio, no por el nombre "Claude"
  '@anthropic\\.com', 'claude\\[bot\\]', 'claude-code',
  // Devin (Cognition)
  'devin(-ai)?', '@cognition',
  // Otros asistentes de código
  'codeium', 'windsurf', 'aider', 'tabnine',
  'sourcegraph', // Cody
  'codegen', 'sweep\\.dev', 'ellipsis-dev', 'devlo',
];

export const AGENT_RE = new RegExp('(' + PATTERNS.join('|') + ')', 'i');

/** ¿La identidad "Nombre <email>" corresponde a un agente de IA? */
export function isAgent(identity) {
  return AGENT_RE.test(identity || '');
}
