# App ESIEA Prospects

## Statuts CI/CD

-   **Test** : [![coverage report](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/badges/main/coverage.svg)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/commits/main)
-   **QA** : [![typecheck](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/typecheck.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main) [![bundle](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/bundle.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main) [![a11y](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/a11y.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main)
-   **Lint** : [![eslint](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/eslint.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main)
-   **Sec** : [![gitleaks](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/gitleaks.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main) [![osv](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/osv.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main)
-   **E2E** : [![offline](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/e2e.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main)
-   **Build** : [![Build](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/badges/main/pipeline.svg)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/commits/main)
    [![Latest Release](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/badges/release.svg)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/releases)

This repository is a project for the ESIEA school, aimed at providing marketing team a simple PWA using ReactNative to collect prospects info during events (fairs, open days, etc.). The app communicates with HubSpot CRM API via a proxy server to store the collected data.

App available at <https://prospect.esiea.fr/>. 

## Dev Requirement

-   Node LTS (≥ 22)
-   pnpm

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

3. Configure the 2 env file. Copy the `.env.example` as `.env.dev` and setup the variable if necessary. Same with `server/.env.example` as `server/.env.local` .

## Admin project

### Run in Dev

3 app are required to run.

The main WebApp trough Vite reloader (on <localhost:5173>)

```bash
pnpm dev
```

The proxy API (on <localhost:3000> to relay to hubspot or the mock) See [server readme](server/readme.md) for more details about the proxy server.

```bash
cd ./server
pnpm dev
```

And the mock server should be run too (unless you run using the production tokens).

It is available on [this link](https://gitlab.esiea.fr/quentin.vanbutsele/hubspot-mock) and expose to <localhost:4000>

```bash
cd ./hubspot-mock
pnpm start
```

### Dev environnement with docker

To run in dev local environnement with docker use : 

```bash
docker-compose -f docker-compose.dev.yml up --build
docker-compose -f docker-compose.dev.yml down -v
```

Then reach <http://localhost:8083> and enjoy 🙂

### Quality

```bash
pnpm lint
pnpm lint:pretty
```

### Tests

```bash
pnpm test
```

### Build 

The output will be on `dist/`. Releases artifacts are available [here](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/releases)

```bash
pnpm run build
```

Version uses [SemVer](https://semver.org/lang/fr/) nomenclature. To bump the version, set the Merge Request label to `release:major | release:minor | release:patch`. A fallback uses `#major/#minor/#patch` keywords in the last commit message. Higher release level win.

## Production

For a fast, offline, dirty deployment procedure [see here](./fast_deploy.md)

But most of the time, rely on the `.gitlab-ci.yml` and the CI Pipeline.

Docker deploy the app on VM `vance` accessible with public url <https://prospect.esiea.fr/>

### CI scenarios

| Scenario                                      | Condition (`rules`)                                                 | Executed jobs (logical order)                                                                                                              |
| --------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **MR → main**                                 | `CI_PIPELINE_SOURCE="merge_request_event"`                          | `test`, `lint`, `typecheck`, `secrets`, _(optional if changes)_ `a11y`, `e2e-offline`, `osv`, **`app-build`**                               |
| **Push on main** (post-merge)                 | `CI_PIPELINE_SOURCE="push" && CI_COMMIT_BRANCH==$CI_DEFAULT_BRANCH` | `test` → `version` → `app-build` → `container:image` → `package` → `release:gitlab` → **`deploy:prod`**                                    |
| **Branch `ci-cd` with `FORCE_RELEASE=true`**  | `CI_COMMIT_BRANCH=="ci-cd" && FORCE_RELEASE=="true"`                | `app-build` → `version` → `container:image` → `package` → `release:gitlab` → _(optional if desired)_ **`deploy:prod`** (currently yes)     |
| **Push tag** (if applicable)                  | _(not explicitly defined)_                                          | By default, no specific job                                                                                                                |
| **MR without frontend changes**               | MR + no changes in `src/**`                                         | `a11y` and `e2e-offline` **not** triggered; the rest run                                                                                   |
| **MR without `pnpm-lock.yaml` change**        | MR + no changes to the lockfile                                     | `osv` **not** triggered                                                                                                                    |

> Note: `deploy:prod` depends on the runner tagged `production` and `vance`, which runs on the production VM.

See [CI Audit](./ci/ci_audit.md) for more details about the CI/CD implementation.
