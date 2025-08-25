# App ESIEA Prospects

[![Build](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/badges/main/pipeline.svg)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/commits/main) [![eslint](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/ci/lint-badge.svg?job=lint)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main)

This repository is a project for the ESIEA school, aimed at providing marketing team an simple android App using ReactNative to collect prospects info during events.

## Dev Requirement

- Node LTS (≥ 20)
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
