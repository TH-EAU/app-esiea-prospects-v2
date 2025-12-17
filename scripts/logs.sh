#!/bin/bash
# Utilitaire pour gérer les logs en production
# Usage: ./scripts/logs.sh <command> [options]

VANCE_HOST="${VANCE_HOST:-vance@prod.esiea.fr}"
APP_LOGS_VOL="/var/lib/docker/volumes/app-prospects-v2_app-logs/_data"
NGINX_LOGS_VOL="/var/lib/docker/volumes/app-prospects-v2_nginx-logs/_data"

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_help() {
  cat << EOF
${GREEN}Utilitaire de gestion des logs - Prospects V2${NC}

Usage: ./scripts/logs.sh <command> [options]

Commandes:
  ${YELLOW}tail-app${NC} [lines]        Voir les dernières lignes des logs app (défaut: 50)
  ${YELLOW}tail-console${NC} [lines]    Voir les dernières lignes des logs console.log (défaut: 50)
  ${YELLOW}tail-nginx${NC} [lines]      Voir les dernières lignes des logs nginx (défaut: 50)
  ${YELLOW}tail-error${NC} [lines]      Voir les erreurs récentes (défaut: 50)
  
  ${YELLOW}grep-app <pattern>${NC}      Chercher un pattern dans les logs app
  ${YELLOW}grep-console <pattern>${NC}  Chercher un pattern dans les logs console
  ${YELLOW}grep-nginx <pattern>${NC}    Chercher un pattern dans les logs nginx
  
  ${YELLOW}stats-nginx${NC}              Afficher les statistiques d'accès
  ${YELLOW}top-ips${NC}                  Top 10 des IPs
  ${YELLOW}http-codes${NC}               Requêtes par code HTTP
  
  ${YELLOW}download-app${NC}             Télécharger les logs app localement
  ${YELLOW}download-nginx${NC}           Télécharger les logs nginx localement
  ${YELLOW}download-all${NC}             Télécharger tous les logs
  
  ${YELLOW}clear-app${NC}                Nettoyer les logs app (attention!)
  ${YELLOW}clear-nginx${NC}              Nettoyer les logs nginx (attention!)
  
  ${YELLOW}help${NC}                     Afficher cette aide

Exemples:
  ./scripts/logs.sh tail-app 100
  ./scripts/logs.sh grep-app "ERROR"
  ./scripts/logs.sh grep-nginx "500"
  ./scripts/logs.sh download-all
EOF
}

run_ssh() {
  ssh "$VANCE_HOST" "$@"
}

scp_from() {
  scp -r "${VANCE_HOST}:$1" "$2"
}

case "$1" in
  tail-app)
    LINES=${2:-50}
    echo -e "${YELLOW}Dernières $LINES lignes des logs app (error.log):${NC}"
    run_ssh "tail -$LINES $APP_LOGS_VOL/error.log"
    ;;
    
  tail-console)
    LINES=${2:-50}
    echo -e "${YELLOW}Dernières $LINES lignes des logs console:${NC}"
    run_ssh "tail -$LINES $APP_LOGS_VOL/console.log"
    ;;
    
  tail-nginx)
    LINES=${2:-50}
    echo -e "${YELLOW}Dernières $LINES lignes des logs nginx:${NC}"
    run_ssh "tail -$LINES $NGINX_LOGS_VOL/prospects-error.log"
    ;;
    
  tail-error)
    LINES=${2:-50}
    echo -e "${YELLOW}Erreurs récentes (app + nginx):${NC}"
    echo -e "\n${GREEN}=== APP ERRORS (error.log) ===${NC}"
    run_ssh "tail -$LINES $APP_LOGS_VOL/error.log"
    echo -e "\n${GREEN}=== CONSOLE LOGS ===${NC}"
    run_ssh "tail -$LINES $APP_LOGS_VOL/console.log"
    echo -e "\n${GREEN}=== NGINX ERRORS ===${NC}"
    run_ssh "tail -$LINES $NGINX_LOGS_VOL/prospects-error.log"
    ;;
    
  grep-app)
    if [ -z "$2" ]; then
      echo -e "${RED}Pattern requis${NC}"
      exit 1
    fi
    echo -e "${YELLOW}Recherche de '$2' dans les logs app (error.log et console.log):${NC}"
    echo -e "\n${GREEN}=== error.log ===${NC}"
    run_ssh "grep -n '$2' $APP_LOGS_VOL/error.log" || true
    echo -e "\n${GREEN}=== console.log ===${NC}"
    run_ssh "grep -n '$2' $APP_LOGS_VOL/console.log" || true
    ;;
    
  grep-console)
    if [ -z "$2" ]; then
      echo -e "${RED}Pattern requis${NC}"
      exit 1
    fi
    echo -e "${YELLOW}Recherche de '$2' dans les logs console:${NC}"
    run_ssh "grep -n '$2' $APP_LOGS_VOL/console.log"
    ;;
    
  grep-nginx)
    if [ -z "$2" ]; then
      echo -e "${RED}Pattern requis${NC}"
      exit 1
    fi
    echo -e "${YELLOW}Recherche de '$2' dans les logs nginx:${NC}"
    run_ssh "grep -n '$2' $NGINX_LOGS_VOL/prospects-access.log"
    ;;
    
  stats-nginx)
    echo -e "${YELLOW}Statistiques d'accès Nginx:${NC}"
    echo -e "\n${GREEN}Top 10 des IPs:${NC}"
    run_ssh "cut -d' ' -f1 $NGINX_LOGS_VOL/prospects-access.log | sort | uniq -c | sort -rn | head -10"
    echo -e "\n${GREEN}Codes HTTP:${NC}"
    run_ssh "grep -oP '\s\K[0-9]{3}(?=\s)' $NGINX_LOGS_VOL/prospects-access.log | sort | uniq -c | sort -rn"
    ;;
    
  top-ips)
    echo -e "${YELLOW}Top 10 des IPs:${NC}"
    run_ssh "cut -d' ' -f1 $NGINX_LOGS_VOL/prospects-access.log | sort | uniq -c | sort -rn | head -10"
    ;;
    
  http-codes)
    echo -e "${YELLOW}Requêtes par code HTTP:${NC}"
    run_ssh "grep -oP '\s\K[0-9]{3}(?=\s)' $NGINX_LOGS_VOL/prospects-access.log | sort | uniq -c | sort -rn"
    ;;
    
  download-app)
    echo -e "${YELLOW}Téléchargement des logs app...${NC}"
    mkdir -p ./logs/app
    scp_from "$APP_LOGS_VOL/*" "./logs/app/"
    echo -e "${GREEN}✓ Logs téléchargés dans ./logs/app${NC}"
    ;;
    
  download-nginx)
    echo -e "${YELLOW}Téléchargement des logs nginx...${NC}"
    mkdir -p ./logs/nginx
    scp_from "$NGINX_LOGS_VOL/*" "./logs/nginx/"
    echo -e "${GREEN}✓ Logs téléchargés dans ./logs/nginx${NC}"
    ;;
    
  download-all)
    echo -e "${YELLOW}Téléchargement de tous les logs...${NC}"
    mkdir -p ./logs
    echo "  - App logs..."
    scp_from "$APP_LOGS_VOL/*" "./logs/"
    echo "  - Nginx logs..."
    scp_from "$NGINX_LOGS_VOL/*" "./logs/"
    echo -e "${GREEN}✓ Tous les logs téléchargés dans ./logs${NC}"
    ;;
    
  clear-app)
    echo -e "${RED}⚠️  Attention: Cela va effacer tous les logs app!${NC}"
    read -p "Confirmer (y/N) ? " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      run_ssh "rm -f $APP_LOGS_VOL/* && echo 'Logs app nettoyés'"
      echo -e "${GREEN}✓ Logs app nettoyés${NC}"
    else
      echo "Annulé"
    fi
    ;;
    
  clear-nginx)
    echo -e "${RED}⚠️  Attention: Cela va effacer tous les logs nginx!${NC}"
    read -p "Confirmer (y/N) ? " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      run_ssh "rm -f $NGINX_LOGS_VOL/* && echo 'Logs nginx nettoyés'"
      echo -e "${GREEN}✓ Logs nginx nettoyés${NC}"
    else
      echo "Annulé"
    fi
    ;;
    
  help)
    print_help
    ;;
    
  *)
    echo -e "${RED}Commande inconnue: $1${NC}"
    echo -e "\nUtilisez './scripts/logs.sh help' pour l'aide"
    exit 1
    ;;
esac
