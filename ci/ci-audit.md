# Analyse exhaustive

## Cohérence générale

* **Stages** : `test → build → deploy → release` : logique, pas de cycles cachés.
* **Séparation MR vs main** :

  * MR = QA complète (test, lint, typecheck, secrets + optionnels a11y/e2e/osv sur `changes`).
  * main = chaîne release complète (test minimal + version + app-build + container:image + package + release + deploy:prod).
* **Branche `ci-cd` + `FORCE_RELEASE=true`** : ouvre une voie “économe” pour valider la chaîne release sans pousser sur `main`. 👍

## Sécurité

* **Tokens** :

  * `container:image` utilise `CI_DEPLOY_USER/CI_DEPLOY_PASSWORD` → OK pour `read/write_registry`.
  * `release:gitlab` : **PAT** requis en variable protégée `GITLAB_TOKEN` → utilisation via **curl** (fiable) + `--fail-with-body`.
* **Variables protégées** :

  * Les jobs release/deploy ne tournent que sur `main` ou `ci-cd+FORCE_RELEASE`, ce qui respecte la règle des **variables protégées** non injectées en MR.
* **Runner prod** :

  * Job `deploy:prod` taggé `production` → ne s’exécute **que** sur le runner de la VM.
  * Recommande **`run_untagged=false`** côté runner (config TOML) pour éviter toute exécution non taggée.
* **Images & registry** :

  * URLs d’assets en `https://…` (GitLab refuse sans schéma).
  * `docker login` s’appuie sur token de déploiement → OK.

## Robustesse & Verbosité

* **Shell strict** : `set -Eeuo pipefail` injecté dans `default:before_script`. ✅
  (Active `set -x` automatiquement si `CI_DEBUG_TRACE=true`).
* **Logs utiles** dans chaque job (echo explicites, dump de `release.json`, http code visibles).
* **Audit non bloquant** (osv) en MR pour ne pas casser la boucle dev.
* **`curl --fail-with-body`** pour échouer clairement si HTTP ≥ 400.
* **`jq`** installe et valide le JSON avant POST → erreurs visibles.
* **Cache pnpm** ajouté → pipelines plus rapides.

## Points d’attention / TODO

* **Noms exacts** service/volume dans `deploy:prod` :

  * j’ai mis `web` et `app_static` **à adapter** selon ton `docker-compose.yml` réel.
* **Chemin dossier prod** : `/srv/app-esiea-prospects-v2` à adapter.
* **`pnpm audit`** : laissé non bloquant (conseillé en MR) ; tu peux ajouter un job de sécurité bloquant sur `main` si culture interne OK.
* **Versioning** :

  * `VERSION="0.0.$CI_PIPELINE_IID"` (simple, déterministe). Si tu as déjà un calcul de version ailleurs, garde-le et remplace le script.
* **`release:gitlab`** :

  * Création du tag idempotente (affiche `HTTP 409` si déjà créé).
  * Le `release.json` **n’inclut pas `ref`** (puisque tag créé avant).
    (si tu préfères laisser GitLab créer le tag, inverse l’ordre et mets `ref`, mais pas les deux à la fois).

---

# Scénarios & jobs déclenchés

| Scénario                                      | Condition (`rules`)                                                 | Jobs exécutés (ordre logique)                                                                                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **MR → main**                                 | `CI_PIPELINE_SOURCE="merge_request_event"`                          | `test`, `lint`, `typecheck`, `secrets`, *(optionnels si changements)* `a11y`, `e2e-offline`, `osv`, **+ `app-build`** (oui, il tourne aussi sur MR pour valider le build) |
| **Push sur main** (post-merge)                | `CI_PIPELINE_SOURCE="push" && CI_COMMIT_BRANCH==$CI_DEFAULT_BRANCH` | `test` → `version` → `app-build` → `container:image` → `package` → `release:gitlab` → **`deploy:prod`**                                                                   |
| **Branche `ci-cd` avec `FORCE_RELEASE=true`** | `CI_COMMIT_BRANCH=="ci-cd" && FORCE_RELEASE=="true"`                | `app-build` → `version` → `container:image` → `package` → `release:gitlab` → *(optionnel si tu veux)* **`deploy:prod`** (actuellement oui)                                |
| **Push tag** (si applicable)                  | *(non défini explicitement)*                                        | Par défaut, pas de job spécifique ; tu peux ajouter une règle si tu veux une release *sur tag*                                                                            |
| **MR sans changements front**                 | MR + pas de changes sur `src/**`                                    | `a11y` et `e2e-offline` **non** déclenchés ; le reste oui                                                                                                                 |
| **MR sans changement `pnpm-lock.yaml`**       | MR + pas de changes sur lock                                        | `osv` **non** déclenché                                                                                                                                                   |

> NB : `deploy:prod` repose sur le runner taggé `production`. Si tu veux le **désactiver** pour les releases forcées (`ci-cd+FORCE_RELEASE`), supprime sa règle correspondante.

---

# Mini-checklist sécurité avant prod

* [ ] `GITLAB_TOKEN` (PAT `api`) **protégé + masqué** (visible uniquement sur `main`/`ci-cd` protégées).
* [ ] `CI_DEPLOY_USER/CI_DEPLOY_PASSWORD` (deploy token registry) **protégés + masqués**.
* [ ] Runner prod : `tags=["production"]`, `run_untagged=false`.
* [ ] Environnement “production” protégé (GitLab → Environments) si dispo.
* [ ] `docker login registry.esiea.fr` fait **sur la VM** avec un **deploy token `read_registry`**.
* [ ] `docker-compose.yml` référence bien **les images complètes** (`registry.esiea.fr/.../node:latest`, `.../nginx:latest`).
* [ ] Adapter `cd /srv/app-esiea-prospects-v2`, `web`, `app_static` aux vrais noms.

---

Si tu veux, je peux ajuster **`deploy:prod`** en lisant *ton* `docker-compose.yml` exact (noms de services/volumes) et te renvoyer la variante prête à coller.
