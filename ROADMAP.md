# Roadmap — dev-standards

Principio: se agrega cuando **duele la duplicación**, no "por las dudas".

## v1 — hoy
- [x] `commit-guard`: rechaza author/committer/co-author de agentes de IA.
- [x] Reusable workflow de CI (`commit-authors.yml`).

## Próximo (cuando aparezca la necesidad real)
- [ ] **commit-lint**: validación de Conventional Commits compartida (hoy cada repo
      la reimplementa; ya existe una versión en `dforce2055/dai`).
- [ ] **Configs base**: preset de `eslint` + `prettier` + `editorconfig` +
      `tsconfig` base, para no copiarlos por repo.
- [ ] **Templates**: PR, ADR, issue templates reutilizables.
- [ ] **Bootstrap**: un comando que instala hook + configs en un repo nuevo de una.

## Fuera de alcance (a propósito)
- Repos **no-npm** (Python, etc.): el hook local no aplica. Se cubren, si hace falta,
  solo por el CI reusable (que es agnóstico de lenguaje).
- Enforcement **duro** server-side: requiere subir los orgs a GitHub Team (rulesets).
  Hoy es soft (hook + CI visible) por decisión de costo.
