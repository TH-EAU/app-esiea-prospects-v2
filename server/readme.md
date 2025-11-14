# Architecture finale pour la PWA et le proxy HubSpot

## Vue d’ensemble

L’idée est d’avoir un serveur qui tourne en continu, mais dont l’accès à la distribution de l’application **PWA** est verrouillé par défaut.  
L'équipe admission peut déverrouiller cet accès via un **formulaire avec mot de passe**, ce qui ouvre l’accès à la PWA.  
Ensuite, l’accès se referme automatiquement.

## Composants principaux

- **Nginx**
  - Sert la PWA
  - Fait office de proxy vers HubSpot
- **Conteneur Node.js** (géré par **PM2** par exemple)
  - Gère le formulaire de déverrouillage (mot de passe)
  - Active/désactive l’accès au dossier de distribution
- **Endpoints hashés**
  - Les routes de l’API miroir sont hashées
  - Cela évite toute découverte accidentelle par les étudiants

## Fonctionnement

1. Le serveur est **toujours actif**.
2. Par défaut, le dossier de la PWA n’est **pas accessible**.
3. L'utilisateur accède à un **formulaire protégé par mot de passe**.
4. Après validation du mot de passe :
   - Le dossier devient accessible le temps de charger index.html et la PWA puis automatiquement désactivé.
5. La PWA utilise les **endpoints hashés** de l’API miroir HubSpot pour éviter la découverte par brute-force.

## Schéma récap

``` mermaid
graph TD
    subgraph CONTENEUR ["Conteneur de production"]
        NGINX[Nginx]
        PWA[["Dossier <code>/dist</code> (PWA)"]]
        PROXY["API Proxy + clef Hubspots<br> (routes hashées)"]
        NODE["Node.js<br> (Formulaire + Timer)"]
    end

    COLLEGUE[Equipe admission 👩] -->|Accès formulaire <br> sur URL interne| NODE
    NODE -->|Déverrouille🔐| NGINX
    NGINX -->|Autorise temporairement| PWA

    TABLETTE[📱 Appareil utilisateur] -->|Accès PWA <br> sur URL interne| NGINX
    TABLETTE -->|Appels API <br> sur URL externe| PROXY
    PROXY -->|Redirection| HUBSPOT((HubSpot API))
```

## Diagramme de séquence complet

``` mermaid
sequenceDiagram
    autonumber

    participant B as Navigateur<br/>(Client)
    participant N as Nginx
    participant X as Express<br/>(Node.js)
    participant SW as Service Worker<br/>(scope /app)
    participant FS as Fichiers<br/>(/usr/share/nginx/html/app)

    Note over B,N: --- Phase 1 : Accès initial non débloqué ---

    B->>N: GET /
    N->>X: proxy_pass / (no matching file)
    X->>B: 302 Redirect → /lock

    B->>N: GET /lock
    N->>X: proxy_pass /lock
    X->>B: unlock.njk (page mot de passe)

    Note over B,N: --- Phase 2 : Formulaire de déverrouillage ---

    B->>N: POST /unlock (password)
    N->>X: proxy_pass /unlock
    X->>X: Vérifie le mot de passe
    X->>B: 302 Redirect → /app/?r=timestamp

    Note over B,N: --- Phase 3 : Accès à l'app sous /app ---

    B->>N: GET /app/?r=ts
    N->>X: proxy_pass /app/?r=ts
    X->>X: Vérifie accessGranted == true
    X->>X: accessGranted ← false (PROD uniquement)
    X->>B: sendFile(/app/index.html)

    Note over B,SW: Le SW peut maintenant être installé

    B->>SW: Enregistrement du SW (registerSW)
    SW->>FS: Precache index.html + assets
    SW-->>B: App disponible offline

    Note over B,N: --- Phase 4 : Navigation interne (online) ---

    B->>N: GET /app/*
    N->>FS: try_files $uri (fallback)
    alt Fichier trouvé
        FS-->>B: Asset (cache HTTP)
    else Aucun fichier
        SW-->>B: Réponse PWA depuis le cache
    end

    Note over B,SW: --- Phase 5 : Mode hors-ligne ---

    B-->>SW: GET /app/index.html (offline)
    SW-->>B: index.html offline (precache)

    B-->>SW: GET /app/assets/* (offline)
    SW-->>B: asset depuis cache

    Note over B: L'application continue de fonctionner hors-ligne

```

## To-Do List

- [x] Compléter la CI pour générer l’image Docker et la publier dans le **GitLab registry**.
- [X] Mettre en place la **page de formulaire** avec mot de passe.
- [X] Configurer **Nginx** et le conteneur **Node** pour qu’ils se parlent :
  - Le Node gère l’authentification.
  - Nginx ouvre/ferme l’accès au dossier selon l’état.
- [X] Générer et utiliser des **endpoints hashés** pour l’API proxy.
- [X] Adapter la PWA pour consommer ces endpoints.

## Résumé

- ✅ Accès maîtrisé et sécurisé.  
- ✅ Process simple pour l'équipe Admissions (un mot de passe, rien de plus).  
- ✅ Sécurité renforcée (HTTPS + proxy + endpoints hashés).  
- ✅ Intégration fluide avec ta CI/CD existante.  
