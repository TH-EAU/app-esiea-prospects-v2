# Liste de tâches par panneau et fonctionnalités

## 1. Panneau : Configuration du salon

- [ ] Définir le salon au lancement de l’application
- [ ] Synchroniser le nom du salon depuis Hubspot (une seule fois)
- [ ] Stocker le nom du salon en local
- [ ] Envoyer en masse les données à la fin de la journée du salon
- [ ] Ajouter un bouton pour :
  - [ ] Ajouter un prospect
  - [ ] Tout supprimer (purge de la tablette, action explicite requise)
  - [ ] Synchroniser les données
  - [ ] Exporter en CSV (debug)
  - [ ] Changer le salon actuel

## 2. Panneau : Liste des prospects

- [ ] Afficher tous les prospects du salon
- [ ] Afficher un témoin d’état du transfert (synchronisation)
- [ ] Permettre de rouvrir la page récap d’un prospect (modification non prioritaire)

## 3. Panneau : Saisie des prospects (multi-pages)

### Page 1/4 : Données personnelles

- [ ] Saisie du nom
- [ ] Saisie du prénom
- [ ] Saisie du téléphone
- [ ] Saisie de l’email
- [ ] Saisie du code postal
  - [ ] Déduire automatiquement la ville et le département selon le code postal (si possible)
- [ ] Sélection du pays (France par défaut)

### Page 2/4 : Parcours scolaire

- [ ] Sélection du niveau d’étude
  - [ ] 3ème / Seconde / Première / Terminale / BUT / Licence / Autre
- [ ] Si lycée : popup pour choisir la spécialité rapidement
- [ ] Saisie du nom du lycée (si pertinent)
- [ ] Saisie du diplôme (BUT, Licence, Bac +X, etc.)

### Page 3/4 : Choix de formation

- [ ] Sélection du programme souhaité :
  - [ ] Ingénieur
  - [ ] Bachelor
  - [ ] Expert
  - [ ] BADGE
  - [ ] MS-SIS
- [ ] Sélection du campus (Paris, Laval, Agen selon la formation)
- [ ] Sélection de l’année (1A, etc.)
- [ ] Si ingénieur, CFA pour 3 et 4A, Campus Laval ou Paris
- [ ] Si ingénieur, Inter pour 1A et 2A
- [ ] Si Expert 2A - 4A : LIA / CSI, Campus Paris ou Agen

### Page 4/4 : Récapitulatif

- [ ] Afficher le récapitulatif des informations saisies
- [ ] Demander l’autorisation RGPD (case à cocher)
- [ ] Proposer d’être contacté par un étudiant

## 4. Gestion de la sortie/abandon de saisie

- [ ] Si l’utilisateur quitte la saisie :
  - [ ] Proposer de continuer à éditer
  - [ ] Proposer de quitter sans enregistrer
  - [ ] Proposer d’enregistrer puis quitter

## 5. Intégration Hubspot

- [ ] Définir la phase « contact entrant »
- [ ] Définir le sous-statut « Contact entrant » (CEn-non phoné) lors de l’insertion dans Hubspot
