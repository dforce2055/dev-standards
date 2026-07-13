# dev-standards

Estándares de ingeniería para utilizar en repositorios npm.

**v1 — `commit-guard`:** rechaza commits autorados o co-autorados por **agentes de
IA** (Cursor, Copilot, Claude, Devin, …). El código lo autora y revisa una persona.
Los **infra bots** (dependabot, github-actions, renovate) pasan; la co-autoría entre
**humanos** también.

> La lista de agentes vive en un solo lugar: [`lib/denylist.mjs`](lib/denylist.mjs).
> Editás ahí y todos los repos la reciben al reinstalar.

## Cómo lo consume un repo (npm + Husky)

Dos capas: un hook local (feedback) y un check de CI (visible en el PR).

### 1. Hook local (Husky)

```bash
npm i -D github:dforce2055/dev-standards#v1
```

`.husky/commit-msg`:

```sh
# fail-open: si el guard no está instalado (falta `npm install`), no bloquea el
# commit — el check de CI lo cubre igual.
if [ -x node_modules/.bin/commit-guard ]; then
  node_modules/.bin/commit-guard --pending "$1" || exit 1
else
  echo "⚠️  commit-guard no instalado — corré 'npm install'. (El check corre igual en CI.)" >&2
fi
```

Y asegurate de tener el auto-install de Husky en `package.json`:

```json
"scripts": { "prepare": "husky" }
```

A partir de ahí, cada `npm install` deja el hook activo — el dev no hace nada extra.

### 2. Check de CI (reusable workflow)

En `.github/workflows/ci.yml` del repo consumidor:

```yaml
jobs:
  commit-authors:
    uses: dforce2055/dev-standards/.github/workflows/commit-authors.yml@v1
```

Corre en cada PR y falla (X roja) si detecta un agente. En repos privados con plan
Free no puede marcarse como *required*, pero el check queda a la vista del reviewer.

## Uso directo del CLI

```bash
commit-guard --pending <commit-msg-file>   # valida el commit en curso (hook)
commit-guard --range <base>..<head>        # valida un rango de commits (CI)
```

Cero dependencias (Node ≥ 18).

## Roadmap

Ver [`ROADMAP.md`](ROADMAP.md). En corto: commit-lint (conventional commits),
configs base (eslint/prettier) y templates de PR/ADR — se agregan cuando aparece la
duplicación real, no antes.
