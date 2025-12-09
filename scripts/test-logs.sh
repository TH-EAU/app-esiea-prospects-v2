#!/bin/bash
# Test Script - Vérifier la persistance des logs
# À exécuter sur la VM Vance après déploiement

echo "🔍 Vérification de la persistance des logs"
echo "==========================================="
echo ""

# 1. Vérifier les volumes
echo "1️⃣  Vérification des volumes"
echo "---"
docker volume ls --filter name=app-prospects
echo ""

# 2. Vérifier les chemins
echo "2️⃣  Chemins des volumes"
echo "---"
echo "App logs:"
docker volume inspect app-prospects-v2_app-logs --format='{{.Mountpoint}}'
echo ""
echo "Nginx logs:"
docker volume inspect app-prospects-v2_nginx-logs --format='{{.Mountpoint}}'
echo ""

# 3. Vérifier les fichiers
echo "3️⃣  Fichiers présents"
echo "---"
echo "App logs files:"
ls -lh /var/lib/docker/volumes/app-prospects-v2_app-logs/_data/
echo ""
echo "Nginx logs files:"
ls -lh /var/lib/docker/volumes/app-prospects-v2_nginx-logs/_data/
echo ""

# 4. Vérifier le contenu
echo "4️⃣  Dernières entrées de logs"
echo "---"
echo "App errors (dernières 5 lignes):"
tail -5 /var/lib/docker/volumes/app-prospects-v2_app-logs/_data/error.log 2>/dev/null || echo "Fichier vide ou inexistant"
echo ""
echo "Nginx errors (dernières 5 lignes):"
tail -5 /var/lib/docker/volumes/app-prospects-v2_nginx-logs/_data/prospects-error.log 2>/dev/null || echo "Fichier vide ou inexistant"
echo ""

# 5. Vérifier la taille
echo "5️⃣  Taille des logs"
echo "---"
du -sh /var/lib/docker/volumes/app-prospects-v2_app-logs/_data/
du -sh /var/lib/docker/volumes/app-prospects-v2_nginx-logs/_data/
echo ""

# 6. Vérifier les conteneurs
echo "6️⃣  État des conteneurs"
echo "---"
docker ps -a --filter name=app-prospects
echo ""

# 7. Vérifier front-dist
echo "7️⃣  État de front-dist (assets)"
echo "---"
if docker volume inspect app-prospects-v2_front-dist &>/dev/null; then
  echo "✅ front-dist existe"
  ls -lh /var/lib/docker/volumes/app-prospects-v2_front-dist/_data/ | head -10
else
  echo "❌ front-dist n'existe pas (normal après déploiement avant up -d)"
fi
echo ""

# 8. Rapport final
echo "8️⃣  Rapport Final"
echo "---"

FRONTEND_VOL=$(docker volume inspect app-prospects-v2_front-dist --format='{{.Name}}' 2>/dev/null)
APPLOGS_VOL=$(docker volume inspect app-prospects-v2_app-logs --format='{{.Name}}' 2>/dev/null)
NGINXLOGS_VOL=$(docker volume inspect app-prospects-v2_nginx-logs --format='{{.Name}}' 2>/dev/null)

echo "✅ front-dist: $([ -n "$FRONTEND_VOL" ] && echo "EXISTS" || echo "MISSING")"
echo "✅ app-logs: $([ -n "$APPLOGS_VOL" ] && echo "EXISTS" || echo "MISSING")"
echo "✅ nginx-logs: $([ -n "$NGINXLOGS_VOL" ] && echo "EXISTS" || echo "MISSING")"

if [ -n "$APPLOGS_VOL" ] && [ -n "$NGINXLOGS_VOL" ]; then
  echo ""
  echo "✨ ✨ ✨ PERSISTANCE DES LOGS: OK! ✨ ✨ ✨"
else
  echo ""
  echo "❌ PROBLÈME: Les volumes de logs ne sont pas créés!"
  echo "→ Exécuter: bash ./scripts/install-logs.sh"
fi
