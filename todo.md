# Liste de tâches par panneau et fonctionnalités

## 1. Panneau : Configuration du salon

- [x] Définir le salon au lancement de l’application
- [x] Synchroniser le nom du salon depuis Hubspot (une seule fois)
- [x] Stocker le nom du salon en local
- [x] Envoyer en masse les données à la fin de la journée du salon
- [x] Ajouter un bouton pour :
  - [x] Ajouter un prospect
  - [x] Tout supprimer (purge de la tablette, action explicite requise)
  - [x] Synchroniser les données
  - [x] Exporter en CSV (debug)
  - [x] Changer le salon actuel

## 2. Panneau : Liste des prospects

- [x] Afficher tous les prospects du salon
- [x] Afficher un témoin d’état du transfert (synchronisation)
- [x] Permettre de rouvrir la page récap d’un prospect (modification non prioritaire)

## 3. Panneau : Saisie des prospects (multi-pages)

### Page 1/4 : Données personnelles

- [x] Saisie du nom
- [x] Saisie du prénom
- [x] Saisie du téléphone
- [x] Saisie de l’email
- [x] Saisie du code postal
  - [ ] Déduire automatiquement la ville et le département selon le code postal (si possible)
- [x] Sélection du pays (France par défaut)

### Page 2/4 : Parcours scolaire

- [x] Sélection du niveau d’étude
  - [X] 3ème / Seconde / Première / Terminale / BUT / Licence / Autre
- [ ] Si lycée : popup pour choisir la spécialité rapidement => nope
- [ ] Saisie du nom du lycée (si pertinent)
- [ ] Saisie du diplôme (BUT, Licence, Bac +X, etc.) => nope

### Page 3/4 : Choix de formation

- [x] Sélection du programme souhaité :
  - [x] Ingénieur
  - [x] Bachelor
  - [x] Expert
  - [x] BADGE
  - [x] MS-SIS
- [x] Sélection du campus (Paris, Laval, Agen selon la formation)
- [x] Sélection de l’année (1A, etc.)
- [x] Si ingénieur, CFA pour 3 et 4A, Campus Laval ou Paris
- [x] Si ingénieur, Inter pour 1A et 2A
- [x] Si Expert 2A - 4A : LIA / CSI, Campus Paris ou Agen

### Page 4/4 : Récapitulatif

- [x] Afficher le récapitulatif des informations saisies
- [ ] Demander l’autorisation RGPD (case à cocher)
- [ ] Proposer d’être contacté par un étudiant

## 4. Gestion de la sortie/abandon de saisie

- [ ] Si l’utilisateur quitte la saisie :
  - [ ] Proposer de continuer à éditer
  - [ ] Proposer de quitter sans enregistrer
  - [ ] Proposer d’enregistrer puis quitter

## 5. Intégration Hubspot

- [ ] Définir le sous-statut « Contact entrant » (CEn-non phoné) lors de l’insertion dans Hubspot => non, géré par les scripts internes


https://magecdn.com/tools/svg-loaders/pacman/

create a branch called release from main
compute version number

bump node version number
commit this change in release
