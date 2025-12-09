# Mock HubSpot - Control API

Le mock HubSpot supporte un système de contrôle d'erreurs pour tester les scénarios d'erreur.

## 🎯 Démarrage

### Mode normal
```bash
cd hubspot-mock
npm run dev  # ou node server.js
```

### Mode CHAOS (aléatoire)
```bash
CHAOS=1 CHAOS_P500=0.3 node server.js
```

## 🎛️ Control API

### Endpoints disponibles

#### 1. Vérifier le statut du mock
```bash
GET /__mock-control/status
```

**Réponse:**
```json
{
  "chaos": false,
  "errorMode": {
    "enabled": false,
    "type": null,
    "code": null,
    "message": null
  },
  "timestamp": "2025-12-01T10:00:00.000Z"
}
```

#### 2. Activer un mode d'erreur

```bash
POST /__mock-control/error/enable
Content-Type: application/json

{
  "type": "validation",
  "code": "INVALID_EMAIL",
  "message": "Invalid email format",
  "propertyName": "email"
}
```

**Types d'erreur disponibles:**
- `validation` → Retourne 400 avec catégorie `VALIDATION_ERROR`
- `unauthorized` → Retourne 401 avec catégorie `AUTHENTICATION_ERROR`
- `server_error` → Retourne 500 avec catégorie `SERVER_ERROR`

#### 3. Désactiver le mode d'erreur
```bash
POST /__mock-control/error/disable
```

#### 4. Réinitialiser le mock
```bash
POST /__mock-control/reset
```

Réinitialise les erreurs **et** supprime toutes les données (prospects, etc.)

## 📝 Utilisation dans les tests E2E

### 1. Via la classe MockControl

```typescript
import { MockControl } from './mock-control';

const mockControl = new MockControl('http://localhost:4000');

// Activer une erreur de validation
await mockControl.enableError(
  'validation',
  'INVALID_EMAIL',
  'Invalid email format',
  'email'
);

// Faire la requête qui va échouer...

// Désactiver l'erreur
await mockControl.disableError();

// Réinitialiser complètement
await mockControl.reset();
```

### 2. Vérifier le statut
```typescript
const status = await mockControl.getStatus();
console.log(status.errorMode); // { enabled: true, type: 'validation', ... }
```

## 🧪 Structure d'erreur HubSpot

Quand un mode d'erreur est activé, le mock retourne:

```json
{
  "status": "error",
  "message": "Invalid email format",
  "errors": [
    {
      "message": "Invalid email format",
      "code": "INVALID_EMAIL",
      "context": {
        "propertyName": ["email"]
      }
    }
  ],
  "category": "VALIDATION_ERROR",
  "correlationId": "a43683b0-5717-4ceb-80b4-104d02915d8c"
}
```

## 🔄 Exemples de flux de test

### Test: Erreur de validation
```typescript
test('should handle validation error', async () => {
  // 1. Préparer le mock
  await mockControl.enableError(
    'validation',
    'INVALID_EMAIL',
    'Invalid email',
    'email'
  );

  // 2. Naviguer et remplir le formulaire
  await page.goto('/');
  await fillForm(page);

  // 3. Soumettre
  await submitForm(page);

  // 4. Vérifier que l'erreur est affichée
  await expect(page.locator('text=Invalid email')).toBeVisible();

  // 5. Nettoyer
  await mockControl.reset();
});
```

### Test: Récupération après erreur
```typescript
test('should recover after error', async () => {
  // 1. Première tentative → erreur
  await mockControl.enableError('server_error');
  await submitAndExpectError(page);

  // 2. Désactiver l'erreur
  await mockControl.disableError();

  // 3. Deuxième tentative → succès
  await submitAndExpectSuccess(page);
});
```

## 🔧 Contrôle par CLI

Vous pouvez aussi contrôler le mock via curl:

```bash
# Activer erreur
curl -X POST http://localhost:4000/__mock-control/error/enable \
  -H "Content-Type: application/json" \
  -d '{
    "type": "validation",
    "code": "INVALID_INTEGER",
    "message": "discount was not a valid number",
    "propertyName": "discount"
  }'

# Désactiver
curl -X POST http://localhost:4000/__mock-control/error/disable

# Réinitialiser
curl -X POST http://localhost:4000/__mock-control/reset

# Vérifier le statut
curl http://localhost:4000/__mock-control/status | jq
```

Ou via PowerShell:  

```powershell
# Activer erreur
WebRequest -Uri http://localhost:4000/__mock-control/error/enable `
  -Method POST `
  -ContentType "application/json" `
  -Body '{
    "type": "validation",
    "code": "INVALID_INTEGER",
    "message": "discount was not a valid number",
    "propertyName": "discount"
  }'
# Désactiver
WebRequest -Uri http://localhost:4000/__mock-control/error/disable -Method POST

# Réinitialiser
WebRequest -Uri http://localhost:4000/__mock-control/reset -Method POST

# Vérifier le statut
WebRequest -Uri http://localhost:4000/__mock-control/status | ConvertFrom-Json
```

## 🐛 Troubleshooting

### Le mock ne démarre pas

```bash
node server.js
# Vérifier le port 4000 est libre
```

### Error: Cannot POST /__mock-control/error/enable

- Vérifier que le mock tourne sur `http://localhost:4000`
- Vérifier les headers `Content-Type: application/json`

### Les erreurs ne sont pas appliquées

- Vérifier le statut: `curl http://localhost:4000/__mock-control/status`
- Vérifier que le `type` est valide: `validation`, `unauthorized`, ou `server_error`
