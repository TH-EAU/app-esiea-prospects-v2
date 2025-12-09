#!/bin/bash
# Script simple de rotation et nettoyage des logs
# À ajouter dans crontab: 0 3 * * * /path/to/scripts/cleanup-logs.sh

set -e

LOGS_DIRS=(
  "/var/lib/docker/volumes/app-prospects-v2_app-logs/_data"
  "/var/lib/docker/volumes/app-prospects-v2_nginx-logs/_data"
)

RETENTION_DAYS=30
MAX_SIZE_MB=100

LOG_FILE="/var/log/app-prospects/maintenance.log"
mkdir -p "$(dirname "$LOG_FILE")"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"
}

rotate_if_needed() {
  local file="$1"
  local max_size_bytes=$((MAX_SIZE_MB * 1024 * 1024))
  
  if [ ! -f "$file" ]; then
    return
  fi
  
  local size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
  
  if [ "$size" -gt "$max_size_bytes" ]; then
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local rotated="${file}.${timestamp}"
    mv "$file" "$rotated"
    gzip "$rotated" 2>/dev/null || true
    log "✓ Rotated: $(basename $file) ($(numfmt --to=iec-i --suffix=B $size 2>/dev/null || echo "$size bytes"))"
  fi
}

cleanup_old_files() {
  local dir="$1"
  local count=0
  local freed=0
  
  if [ ! -d "$dir" ]; then
    log "❌ Directory not found: $dir"
    return
  fi
  
  while IFS= read -r file; do
    local size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
    rm -f "$file"
    ((count++))
    ((freed+=size))
    log "  🗑️  Deleted: $(basename $file)"
  done < <(find "$dir" -type f -mtime +"$RETENTION_DAYS" 2>/dev/null)
  
  if [ "$count" -gt 0 ]; then
    log "✓ Cleanup: $count file(s) deleted in $(basename $dir) ($(numfmt --to=iec-i --suffix=B $freed 2>/dev/null || echo "$freed bytes"))"
  fi
}

main() {
  log "========== Log Maintenance Started =========="
  
  for dir in "${LOGS_DIRS[@]}"; do
    if [ -d "$dir" ]; then
      log "Processing: $dir"
      
      # Rotate large files
      for logfile in "$dir"/*.log; do
        if [ -f "$logfile" ]; then
          rotate_if_needed "$logfile"
        fi
      done
      
      # Clean old files
      cleanup_old_files "$dir"
    fi
  done
  
  log "========== Log Maintenance Completed =========="
  log ""
}

main
