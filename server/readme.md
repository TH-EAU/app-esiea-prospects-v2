# Architecture finale pour la PWA et le proxy HubSpot

## Vue d’ensemble

L’idée est d’avoir un serveur qui tourne en continu, mais dont l’accès à la distribution de l’application **PWA** est verrouillé par défaut.  
L'équipe admission peut déverrouiller cet accès via un **formulaire avec mot de passe**, ce qui ouvre l’accès pour une durée limitée (ex. 1 heure).  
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
3. La collègue accède à un **formulaire protégé par mot de passe**.
4. Après validation du mot de passe :
   - Le dossier devient accessible pendant une durée limitée (ex. 1h).
   - Après ce délai, l’accès est automatiquement désactivé.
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

    COLLEGUE[Maëlle 👩] -->|Accès formulaire <br> sur URL interne| NODE
    NODE -->|Déverrouille🔐| NGINX
    NGINX -->|Autorise temporairement| PWA

    TABLETTE[📱 Appareil utilisateur] -->|Accès PWA <br> sur URL interne| NGINX
    TABLETTE -->|Appels API <br> sur URL externe| PROXY
    PROXY -->|Redirection| HUBSPOT((HubSpot API))

```

## To-Do List

- [ ] Compléter la CI pour générer l’image Docker et la publier dans le **GitLab registry**.
- [ ] Mettre en place la **page de formulaire** avec mot de passe.
- [ ] Configurer **Nginx** et le conteneur **Node** pour qu’ils se parlent :
  - Le Node gère l’authentification.
  - Nginx ouvre/ferme l’accès au dossier selon l’état.
- [ ] Générer et utiliser des **endpoints hashés** pour l’API proxy.
- [ ] Adapter la PWA pour consommer ces endpoints.

## Résumé

- ✅ Accès maîtrisé et sécurisé.  
- ✅ Process simple pour l'équipe Admissions (un mot de passe, rien de plus).  
- ✅ Sécurité renforcée (HTTPS + proxy + endpoints hashés).  
- ✅ Intégration fluide avec ta CI/CD existante.  
