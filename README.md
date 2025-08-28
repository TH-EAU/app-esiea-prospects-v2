# App ESIEA Prospects

## Statuts CI

| Catégorie | Badges |
|---|---|
| **Test** | [![coverage](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/badges/main/coverage.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) |
| **QA** | [![typecheck](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/typecheck.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) [![bundle](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/bundle.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) [![a11y](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/a11y.svg?job=a11y)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) |
| **Lint** | [![eslint](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/lint-badge.svg?job=lint)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) |
| **Sec** | [![gitleaks](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/gitleaks.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) [![osv](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/osv.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) |
| **E2E** | [![offline](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/offline.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) |
| **Build** | [![Build](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/badges/main/pipeline.svg)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/commits/main) |

This repository is a project for the ESIEA school, aimed at providing marketing team an simple android App using ReactNative to collect prospects info during events.

## Dev Requirement

- Node LTS (≥ 22)
- pnpm

Recommended VSCode Extension are present in `.vscode/extensions.json` and should be automatically installed.

A simple Mock Server is available on [this link](https://gitlab.esiea.fr/quentin.vanbutsele/hubspot-mock)

## Setting up the project

1. Clone the repository

```bash
git clone <repository-url>
cd <repository-directory>
```

2. Install dependencies

```bash
pnpm install
```

## Admin project

### Run in dev

```bash
pnpm run dev
```

### Quality

```bash
pnpm lint
```

### Tests

```bash
pnpm test
```

### Build release

The output will be on `dist/`

```bash
pnpm run build
```
