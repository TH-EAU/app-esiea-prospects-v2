#!/bin/bash
# Installation du système de logs sur la VM Vance
# À exécuter une seule fois

set -e

echo "🚀 Installation du système de persistance des logs..."

# Créer les répertoires nécessaires
sudo mkdir -p /opt/scripts
sudo mkdir -p /var/log/app-prospects

# Copier le script de nettoyage
echo "📋 Installation du script de nettoyage..."
sudo cp ./scripts/cleanup-logs.sh /opt/scripts/
sudo chmod +x /opt/scripts/cleanup-logs.sh

# Ajouter à la cron
echo "⏰ Configuration de la cron..."
CRON_JOB="0 3 * * * /opt/scripts/cleanup-logs.sh >> /var/log/app-prospects/maintenance.log 2>&1"

# Vérifier si la cron existe déjà
if ! crontab -l | grep -F "cleanup-logs.sh" > /dev/null 2>&1; then
  (crontab -l 2>/dev/null || true; echo "$CRON_JOB") | crontab -
  echo "✓ Cron job added"
else
  echo "✓ Cron job already exists"
fi

# Créer le volume si nécessaire
echo "💾 Creating Docker volumes..."
docker volume create app-prospects-v2_app-logs 2>/dev/null || echo "Volume app-logs already exists"
docker volume create app-prospects-v2_nginx-logs 2>/dev/null || echo "Volume nginx-logs already exists"

# Vérifier les volumes
echo -e "\n✅ Volumes created/verified:"
docker volume ls | grep "app-prospects"

# Afficher les chemins
echo -e "\n📍 Log locations:"
echo "App logs:   $(docker volume inspect app-prospects-v2_app-logs --format='{{.Mountpoint}}')"
echo "Nginx logs: $(docker volume inspect app-prospects-v2_nginx-logs --format='{{.Mountpoint}}')"

echo -e "\n✨ Installation completed!"
echo "📖 See LOGS_GUIDE.md for usage instructions"
