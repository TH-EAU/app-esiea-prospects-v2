# App ESIEA Prospects

## Statuts CI/CD

- **Test** : [![coverage report](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/badges/main/coverage.svg)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/commits/main)
- **QA** : [![typecheck](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/typecheck.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) [![bundle](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/bundle.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) [![a11y](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/a11y.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main)
- **Lint** : [![eslint](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/eslint.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main)
- **Sec** : [![gitleaks](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/gitleaks.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) [![osv](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/osv.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main)
- **E2E** : [![offline](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/e2e.svg?job=badges)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/pipelines?ref=main) 
- **Build** : [![Build](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/badges/main/pipeline.svg)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/commits/main)
[![Latest Release](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/badges/release.svg)](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/releases)

This repository is a project for the ESIEA school, aimed at providing marketing team a simple PWA using ReactNative to collect prospects info during events (fairs, open days, etc.). The app communicates with HubSpot CRM via its API to store the collected data.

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

### Run in Dev

3 app are required : 

The main WebApp trough Vite

```bash
pnpm dev
```

The proxy API

```bash
cd ./server
pnpm dev
```

And the mock server should be run too (unless you run using the production tokens).

### Quality

```bash
pnpm lint
pnpm lint:pretty
```

### Tests

```bash
pnpm test
```

### Build release

The output will be on `dist/`. Releases artifacts are available [here](https://gitlab.esiea.fr/quentin.vanbutsele/app-esiea-prospects-v2/-/releases)

docker build -t quentinvb/app-prospect-v2 .

```bash
pnpm run build
```

Version uses [SemVer](https://semver.org/lang/fr/) nomenclature. To bump the version, set the Merge Request label to `release:major | release:minor | release:patch`. A fallback uses `#major/#minor/#patch` keywords in the last commit message. Higher release level win.

### Production

``` bash
docker-compose up --build
docker-compose down -v   
```

Docker deploy on vance accessible with url http://10.8.33.107:8083/

