# App Prospect ESIEA

[![eslint](https://gitlab.esiea.fr/%{project_namespace}/-/jobs/artifacts/%{default_branch}/raw/ci/lint-badge.svg?job=lint)](https://gitlab.esiea.fr/%{project_namespace}/-/pipelines?ref=%{default_branch})

[![Build](https://gitlab.esiea.fr/%{project_namespace}/badges/%{default_branch}/pipeline.svg)](https://gitlab.esiea.fr/%{project_namespace}/-/commits/%{default_branch})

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
