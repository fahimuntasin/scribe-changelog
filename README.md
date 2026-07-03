# Scribe

**Generate beautiful changelogs from your git commit history.**

Scribe is a zero-config CLI that turns conventional commits into polished `CHANGELOG.md` files — grouped by version, categorized by type, with commit links included.

```bash
npx scribe-changelog preview
npx scribe-changelog generate
npx scribe-changelog since v1.0.0
```

## Why Scribe?

- **No config files** — works out of the box with any git repo
- **Conventional commits** — groups `feat`, `fix`, `docs`, and more automatically
- **Tag-aware** — builds sections per git tag, plus an Unreleased section
- **GitHub links** — auto-links commits when `origin` points to GitHub
- **Breaking changes** — highlights `feat!` and breaking commits

## Install

```bash
npm install -g scribe-changelog
```

Or run without installing:

```bash
npx scribe-changelog preview
```

> **npm publish:** login with `npm login`, then run `npm publish --access public` from the repo root.

## Usage

### Preview in terminal

```bash
scribe preview
```

### Generate CHANGELOG.md

```bash
scribe generate
scribe generate --output HISTORY.md
scribe generate --max-releases 5
scribe generate --no-unreleased
```

### Changes since a tag

```bash
scribe since v1.2.0
```

### Custom range

```bash
scribe preview --range v1.0.0..v2.0.0
```

## Commit format

Scribe understands [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(auth): add OAuth2 login flow
fix(api): handle request timeouts
docs: update installation guide
feat!: remove deprecated endpoints
```

| Type | Section |
|------|---------|
| `feat` | Features |
| `fix` | Bug Fixes |
| `perf` | Performance |
| `refactor` | Refactoring |
| `docs` | Documentation |
| `test` | Tests |
| `build` | Build |
| `ci` | CI |
| `chore` | Chores |

Non-conventional messages land in **Other**.

## Example output

```markdown
# Changelog

## Unreleased

### Features

- **auth:** add OAuth2 login flow ([a1b2c3d](https://github.com/you/repo/commit/a1b2c3d))

### Bug Fixes

- **api:** handle request timeouts ([d4e5f6a](https://github.com/you/repo/commit/d4e5f6a))

## v1.0.0 — 2026-06-15

### Features

- initial release ([1234567](https://github.com/you/repo/commit/1234567))
```

## Development

```bash
git clone https://github.com/YOUR_USERNAME/scribe-changelog.git
cd scribe-changelog
npm install
npm test
npm run build
npm run dev -- preview
```

## License

MIT
