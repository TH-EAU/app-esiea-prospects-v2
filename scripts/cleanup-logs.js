#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logsDir = path.join(__dirname, '..', 'server','logs');

const RETENTION_DAYS = process.env.LOG_RETENTION_DAYS || 30;
const MAX_FILE_SIZE = process.env.LOG_MAX_SIZE || 100 * 1024 * 1024; // 100MB

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function cleanOldLogs() {
  if (!fs.existsSync(logsDir)) {
    console.log(`Logs directory ${logsDir} does not exist`);
    return;
  }

  const now = Date.now();
  const maxAge = RETENTION_DAYS * 24 * 60 * 60 * 1000;
  let totalDeleted = 0;
  let totalFreed = 0;

  console.log(`\n📋 Nettoyage des logs (rétention: ${RETENTION_DAYS} jours)\n`);

  fs.readdirSync(logsDir).forEach(file => {
    const filePath = path.join(logsDir, file);
    const stats = fs.statSync(filePath);
    const age = now - stats.mtime.getTime();

    if (age > maxAge) {
      const sizeKB = stats.size;
      try {
        fs.unlinkSync(filePath);
        totalDeleted++;
        totalFreed += sizeKB;
        console.log(`  🗑️  ${file} (${formatBytes(sizeKB)}) - supprimé`);
      } catch (err) {
        console.error(`  ❌ Erreur lors de la suppression de ${file}: ${err.message}`);
      }
    } else {
      const daysOld = Math.floor(age / (24 * 60 * 60 * 1000));
      console.log(`  ✓ ${file} (${formatBytes(sizeKB)}) - ${daysOld}j`);
    }
  });

  if (totalDeleted > 0) {
    console.log(`\n✅ ${totalDeleted} fichier(s) supprimé(s) (${formatBytes(totalFreed)} libérés)\n`);
  } else {
    console.log(`\n✓ Aucun fichier à supprimer\n`);
  }
}

function rotateLogIfNeeded(filename) {
  const filePath = path.join(logsDir, filename);
  
  if (!fs.existsSync(filePath)) {
    return;
  }

  const stats = fs.statSync(filePath);
  
  if (stats.size > MAX_FILE_SIZE) {
    const timestamp = new Date().toISOString().split('T')[0];
    const rotatedPath = path.join(logsDir, `${filename}.${timestamp}`);
    
    try {
      fs.renameSync(filePath, rotatedPath);
      console.log(`📦 Rotation: ${filename} → ${path.basename(rotatedPath)}`);
    } catch (err) {
      console.error(`❌ Erreur rotation ${filename}: ${err.message}`);
    }
  }
}

// Main
console.log('🔧 Maintenance des logs');

// Rotate if needed
rotateLogIfNeeded('error.log');
rotateLogIfNeeded('access.log');

// Clean old logs
cleanOldLogs();

console.log('✨ Maintenance terminée\n');
