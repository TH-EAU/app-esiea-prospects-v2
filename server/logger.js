import fs from 'fs';
import path from 'path';
import morgan from 'morgan';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Créer le dossier logs s'il n'existe pas
const logsDir = path.join(__dirname, 'logs');
try {
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true, mode: 0o755 });
  }
} catch (error) {
  console.error('Failed to create logs directory:', error);
  // Continuer même si la création échoue
}

// Stream pour les logs HTTP
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, 'access.log'),
  { flags: 'a' } // append mode
);

// Stream pour les logs d'erreurs
const errorLogStream = fs.createWriteStream(
  path.join(logsDir, 'error.log'),
  { flags: 'a' }
);

// Stream pour les logs généraux (console)
const consoleLogStream = fs.createWriteStream(
  path.join(logsDir, 'console.log'),
  { flags: 'a' }
);

// Middleware Morgan pour HTTP logs (skip in tests - morgan can be slow)
const morganLoggerMiddleware = process.env.NODE_ENV === 'test' 
  ? (req, res, next) => next()
  : morgan('combined', { stream: accessLogStream });

export const httpLogger = morganLoggerMiddleware;

// Override console.log, console.error, console.warn pour écrire dans les fichiers
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;

console.log = function(...args) {
  const timestamp = new Date().toISOString();
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  const logMessage = `[${timestamp}] LOG: ${message}\n`;
  
  consoleLogStream.write(logMessage);
  originalLog.apply(console, args);
};

console.error = function(...args) {
  const timestamp = new Date().toISOString();
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  const logMessage = `[${timestamp}] ERROR: ${message}\n`;
  
  errorLogStream.write(logMessage);
  originalError.apply(console, args);
};

console.warn = function(...args) {
  const timestamp = new Date().toISOString();
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  const logMessage = `[${timestamp}] WARN: ${message}\n`;
  
  errorLogStream.write(logMessage);
  originalWarn.apply(console, args);
};

// Fonction pour nettoyer les logs anciens (optionnel)
export const cleanOldLogs = (ageInDays = 30) => {
  const now = Date.now();
  const maxAge = ageInDays * 24 * 60 * 60 * 1000;
  
  try {
    fs.readdirSync(logsDir).forEach(file => {
      const filePath = path.join(logsDir, file);
      const fileStats = fs.statSync(filePath);
      
      if (now - fileStats.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath);
        console.log(`Deleted old log file: ${file}`);
      }
    });
  } catch (error) {
    console.error('Error cleaning old logs:', error);
  }
};

// Écrire un log de démarrage
export const logStartup = () => {
  const startupMessage = `
======================================
ESIEA Prospect App version ${process.env.APP_VERSION} started in ${process.env.NODE_ENV || 'development'} at ${new Date().toISOString()}
======================================`;
  
  errorLogStream.write(startupMessage);
  console.log(startupMessage);
};

export default {
  httpLogger,
  cleanOldLogs,
  logStartup,
};
