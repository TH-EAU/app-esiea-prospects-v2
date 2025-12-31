# App ESIEA Prospects

## Statuts CI/CD

- **Test** : [![coverage report](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/badges/main/coverage.svg)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/commits/main)
- **QA** : [![typecheck](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/typecheck.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main) [![bundle](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/bundle.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main) [![a11y](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/a11y.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main) (WCAG2A)
- **Lint** : [![eslint](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/eslint.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main)
- **Sec** : [![gitleaks](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/gitleaks.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main) [![osv](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/osv.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main)
- **E2E** : [![offline](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/e2e.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines?ref=main)
- **Build** : [![Build](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/badges/main/pipeline.svg)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/pipelines)
  [![Latest Release](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/badges/release.svg)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/releases) [![todos](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/jobs/artifacts/main/raw/artifacts/badges/todos.svg?job=badges)](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/issues)

## App description

This project for the [ESIEA](https://www.esiea.fr) school, aimed at providing marketing team a simple [PWA](https://developer.mozilla.org/fr/docs/Web/Progressive_web_apps) app using [React](https://fr.react.dev) with [VitePWA](https://vite-pwa-org.netlify.app) to collect prospects info during events (fairs, open days, etc.). The app communicates with [HubSpot](https://www.hubspot.fr) CRM API through a proxy server to store the collected data.

This technology choice enable platform agnostic execution on android tablet, iPad, smartphone, even a desktop browser. Furthermore it allows the dev teams to use the full power of modern web technologies.

But the PWA technology come with a high cost concerning assets caching management, cache invalidation and app reloading. (see [MR23](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/merge_requests/23))

This mono-repository contains the PWA in `src`, the proxy server in `server` and the Hubspot mock in `hubspot-mock`.

App is available at <https://prospect.esiea.fr/>.

```mermaid
    graph LR
        a[PWA]-->b
        subgraph vm [VM with containers]
            b[NGinx]-->c[Node]
        end
        c-->d[Hubspot CRM]

```

## Dev Requirement

- Node LTS (≥ 22)
- pnpm

Recommended VSCode Extension are present in `.vscode/extensions.json` and should be automatically installed.

A set of VSCode Tasks are also defined in `.vscode/tasks.json`. It Triggers the automatic launch of the packages installation, then launches the 3 Apps for fast development.

## Setting up the project

1. Clone the repository

```bash
git clone <repository-url>
cd <repository-directory>
```

2. Install dependencies (pnpm lockfile handle automatically the 3 packages)

```bash
pnpm install
```

3. Configure the 2 env file. Copy the`.env.example` as `.env.dev` and setup the variable if necessary. Same with `server/.env.example` as `server/.env.local` .

```bash
cp .env.example .env.local
cp ./server/env.example ./server/.env.local
cp ./hubspot-mock/env.example ./hubspot-mock/.env.local
```

The env variable must respect those constraints :

- `VITE_UUID_NAMESPACE` and `UUID_NAMESPACE` must be the same.
- `HUBSPOT_BASE_URL` redirect to the mock url (see below)
- `HUBSPOT_ACCESS_TOKEN` must be the hubspot secret token (ask your admin) or the token from the mock named `FAKE_ACCESS_TOKEN`(typicaly a uid).
- `HUBSPOT_CLIENT_SECRET` is only required in production

## Admin project

### Run in dev locally

To run in dev local environnement with nodemon, you need to create the 2 `.env` file (see above). 3 app are required to run locally.

The **main WebApp** trough Vite reloader (on <localhost:5173>)

```bash
pnpm dev
```

The **proxy API** (on <localhost:3000> to relay to hubspot or the mock) See [server readme](server/readme.md) for more details about the proxy server and the security process.

```bash
cd ./server
pnpm dev
```

And **the mock server** should be run too unless you run using the production tokens and send data to the real production (you punk !).

It  will expose to <localhost:4000> a miror of the hubspot endpoints. Moreover, its feature chaos mode to tests with aleas. See [the readme](./hubspot-mock/MOCK_CONTROL_README.md).

```bash
cd ./hubspot-mock
pnpm start
```

### Run in Dev environnement with docker

The app is deployed using the [ESIEA Gitlab forge](https://gitlab.esiea.fr) and containers. The whole PWA mechanism and cache relay heavily on the Node.JS Proxy server and NGinx reverse proxy. To develop (and debug) this architecture, the dev environnement can be fully setup with docker locally.

To run in dev local environnement with docker, you need to create 2 .env file from the previous one.

```bash
cp .env.local .env.dev.local
cp .server/env.local .server/.env.dev.local
```

Change the variable `VITE_HUBSPOT_PROXY_BASE_URL` in the `.env.local` at the root to <localhost:8083>. Then you can run :

```bash
#up
docker-compose -f docker-compose.dev.yml up --build
#down
docker-compose -f docker-compose.dev.yml down
docker volume rm app-prospects-v2_front-dist
```

Then reach <http://localhost:8083> and enjoy 🙂.
Note : the volume with the assets `app-prospects-v2_front-dist` is shared (and regenerated each build) so the `volume rm` command is required to teardown the volume. (It should be improved)

### Quality

```bash
pnpm lint
pnpm lint:pretty
```

### Tests

```bash
pnpm test
```

### Accessibility tests

```bash
pnpm a11y:ci
```

[Pa11y tests documentation](https://www.npmjs.com/package/pa11y#actions)

Rebuild and publish the CI image used for accessibility tests:

```bash
docker build -f Dockerfile.pa11y \
  -t registry.esiea.fr/centre-info/app-esiea-prospects-v2/pa11y:24 .

docker login registry.esiea.fr
docker push registry.esiea.fr/centre-info/app-esiea-prospects-v2/pa11y:24
```

This image contains Chrome (Puppeteer), pnpm and Pa11y, and is used directly in the CI job `a11y`.  

### Build

The output will be on `dist/`. Releases artifacts are available [here](https://gitlab.esiea.fr/centre-info/app-esiea-prospects-v2/-/releases)

```bash
pnpm run build
```

Versions uses [SemVer](https://semver.org/lang/fr/) nomenclature. To bump the version, set the Merge Request label to `release:major | release:minor | release:patch`. A fallback uses `#major/#minor/#patch` keywords in the last commit message. Higher release level win.

## Production

For a fast, offline, dirty deployment procedure [see here](./fast_deploy.md).

But most of the time, rely on the `.gitlab-ci.yml` and the CI Pipeline.

Docker deploy the app on VM `vance` accessible with public url <https://prospect.esiea.fr/>

### CI scenarios

| Scenario                                     | Condition (`rules`)                                                 | Executed jobs (logical order)                                                                                                          |
| -------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **MR → main**                                | `CI_PIPELINE_SOURCE="merge_request_event"`                          | `test`, `lint`, `typecheck`, `secrets`, _(optional if changes)_ `a11y`, `e2e-offline`, `osv`, **`app-build`**                          |
| **Push on main** (post-merge)                | `CI_PIPELINE_SOURCE="push" && CI_COMMIT_BRANCH==$CI_DEFAULT_BRANCH` | `test` → `version` → `app-build` → `container:image` → `package` → `release:gitlab` → **`deploy:prod`**                                |
| **Branch `ci-cd` with `FORCE_RELEASE=true`** | `CI_COMMIT_BRANCH=="ci-cd" && FORCE_RELEASE=="true"`                | `app-build` → `version` → `container:image` → `package` → `release:gitlab` → _(optional if desired)_ **`deploy:prod`** (currently yes) |
| **Push tag** (if applicable)                 | _(not explicitly defined)_                                          | By default, no specific job                                                                                                            |
| **MR without frontend changes**              | MR + no changes in `src/**`                                         | `a11y` and `e2e-offline` **not** triggered; the rest run                                                                               |
| **MR without `pnpm-lock.yaml` change**       | MR + no changes to the lockfile                                     | `osv` **not** triggered                                                                                                                |

> Note: `deploy:prod` depends on the runner tagged `production` and `vance`, which runs on the production VM.

See [CI Audit](./ci/ci_audit.md) for more details about the CI/CD implementation.
