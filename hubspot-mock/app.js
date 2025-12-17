// mock-server/server.js
import "dotenv/config";
import express, { json } from "express";
import { createHash, randomUUID } from "crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import path, { join } from "path";
import cors from "cors";
import morgan from "morgan";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(json());
app.use(morgan("combined"));

// ---------- Error control mode ----------
// Mode pour forcer des erreurs (peut être contrôlé via API)
let errorMode = {
  enabled: false,
  type: null, // 'validation' | 'unauthorized' | 'server_error'
  code: null, // 'INVALID_INTEGER' | 'INVALID_EMAIL' | etc.
  message: null,
};

let timeoutMode = {
  enabled: false,
};

// Track responses waiting indefinitely (for timeout mode cleanup)
let pendingResponses = [];

// ---------- Auth Bearer ----------
const REQUIRE_AUTH = false;
const VALID_TOKEN = process.env.FAKE_ACCESS_TOKEN;

// (auth middleware)
app.use((req, res, next) => {
  if (!REQUIRE_AUTH) return next();
  const h = req.header("authorization") || "";
  const ok = h.startsWith("Bearer ") && h.slice(7) === VALID_TOKEN;
  if (!ok) return res.status(401).json({ error: "Unauthorized" });
  next();
});

// ---------- Chaos middleware (optionnel) ----------
if (process.env.CHAOS_ENABLED) {
  app.use(async (req, res, next) => {
    // Latence aléatoire (0..CHAOS_MAX_LATENCY)
    const delay = Math.floor(Math.random() * Math.max(0, process.env.CHAOS_MAX_LATENCY));
    await new Promise((r) => setTimeout(r, delay));

    // Erreur 401 aléatoire (après auth OK, pour tester les refresh token, etc.)
    if (Math.random() < process.env.CHAOS_P401) {
      return res.status(401).json({ error: "Chaos 401" });
    }
    // Erreur 500 aléatoire
    if (Math.random() < process.env.CHAOS_P500) {
      return res.status(500).json({ error: "Chaos 500" });
    }
    next();
  });
}

// ---------- Données ----------
const now = () => Date.now();
// Chargement/sauvegarde des données
const dataDir = join(__dirname, "data");
const exhibitionsFile = join(dataDir, "exhibitions.json");
const prospectsFile = join(dataDir, "prospects.json");
const eventAttendanceFile = join(dataDir, "eventAttendance.json");

function loadJson(file, fallback) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function loadJsonWithFixture(file, fallback, fixturePath) {
  // Try to load from data directory
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    // Try to load from fixtures directory if file doesn't exist in data
    if (fixturePath && !existsSync(file)) {
      try {
        return JSON.parse(readFileSync(fixturePath, "utf8"));
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function saveJson(file, data) {
  try {
    // Ensure directory exists before writing
    const dir = path.dirname(file);
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error(`Error saving JSON to ${file}:`, err);
  }
}

let exhibitions = loadJsonWithFixture(exhibitionsFile, [], join(__dirname, "fixtures", "exhibitions.json"));

// ---------- ETag helpers ----------
function computeEtag(data) {
  const str = JSON.stringify(data);
  return createHash("sha1").update(str).digest("hex");
}

// ---------- HubSpot Error helpers ----------
function createHubspotError(category, message, code, propertyName) {
  return {
    status: "error",
    message: message || `${category} error occurred`,
    errors: [
      {
        message: message || `${category} error`,
        code: code || "UNKNOWN_ERROR",
        context: propertyName
          ? { propertyName: Array.isArray(propertyName) ? propertyName : [propertyName] }
          : {},
      },
    ],
    category: category,
    correlationId: randomUUID(),
  };
}

// Middleware pour contrôler les erreurs
async function errorControlMiddleware(req, res, next) {
  // If timeout mode is enabled, don't respond - let the request hang
  // so the server's timeout middleware can detect it and respond with 504
  if (timeoutMode.enabled) {
    // Track this response so we can close it during reset
    pendingResponses.push(res);
    // Don't call next(), just leave the response open indefinitely
    return;
  }
  
  // Si le mode erreur est activé, retourner une erreur
  if (errorMode.enabled) {
    let statusCode = 400;
    let errorResponse;

    switch (errorMode.type) {
      case "validation":
        errorResponse = createHubspotError(
          "VALIDATION_ERROR",
          errorMode.message || "Validation error occurred",
          errorMode.code || "INVALID_VALUE",
          errorMode.propertyName,
        );
        statusCode = 400;
        break;

      case "unauthorized":
        errorResponse = createHubspotError(
          "AUTHENTICATION_ERROR",
          errorMode.message || "Authentication failed",
          "INVALID_TOKEN",
        );
        statusCode = 401;
        break;

      case "server_error":
        errorResponse = createHubspotError(
          "SERVER_ERROR",
          errorMode.message || "Internal server error",
          "INTERNAL_ERROR",
        );
        statusCode = 500;
        break;

      default:
        return next();
    }
    res.status(statusCode).json(errorResponse);
  } else {
    next();
  }
}

// ---------- Routes ----------

// Structure d'exhibitions pour HubSpot
function toHubspotEvent(e) {
  return {
    eventName: e.name,
    eventType: "test-type",
    startDateTime: new Date(e.date).toISOString(),
    endDateTime: new Date(Date.parse(e.date) + 3 * 24 * 3600 * 1000).toISOString(),
    eventOrganizer: "testEventOrganizer",
    eventDescription: "testDescription",
    eventUrl: "testURL",
    eventCancelled: !e.active,
    eventCompleted: false,
    customProperties: [
      { name: "test_custom_prop", value: "1" },
      { name: "test_prop", value: "2" },
    ],
    objectId: e.remoteId || e.id,
    externalEventId: null,
    eventStatus: e.active ? "ACTIVE" : "CANCELLED",
    appInfo: { id: "111", name: "Zoom" },
    registrants: 1,
    attendees: 1,
    cancellations: 2,
    noShows: 0,
    createdAt: new Date(e.createdAt).toISOString(),
    updatedAt: new Date(e.updatedAt).toISOString(),
  };
}

// GET all exhibitions (HubSpot format)
app.get("/marketing/v3/marketing-events", errorControlMiddleware, (req, res) => {
  const payload = {
    paging: { next: { after: "", link: null } },
    results: exhibitions.map(toHubspotEvent),
  };
  const etag = computeEtag(payload);
  if (req.headers["if-none-match"] === etag) {
    return res.status(304).end();
  }
  res.setHeader("ETag", etag);
  res.json(payload);
});

// GET all exhibitions (Mock Read)
app.get("/exhibitions", (req, res) => {
  const payload = exhibitions;
  const etag = computeEtag(payload);
  if (req.headers["if-none-match"] === etag) {
    return res.status(304).end();
  }
  res.setHeader("ETag", etag);
  res.json(payload);
});

// POST /crm/v3/objects/contacts : création d'un prospect
let prospects = loadJson(prospectsFile, []);
app.post("/crm/v3/objects/contacts", errorControlMiddleware, (req, res) => {
  const props = req.body.properties || {};
  const nowMs = now();
  const newProspect = {
    id: randomUUID(),
    ...props,
    createdAt: nowMs,
    updatedAt: nowMs,
  };
  prospects.push(newProspect);
  saveJson(prospectsFile, prospects);
  res.status(201).json({ ok: true, prospect: newProspect });
});

// POST /crm/v3/objects/contacts/batch/upsert : upsert de prospects
app.post("/crm/v3/objects/contacts/batch/upsert", errorControlMiddleware, (req, res) => {
  const inputs = req.body.inputs || [];
  let upserted = [];
  for (const input of inputs) {
    let found = prospects.find((p) => p[input.idProperty] === input.id);
    if (found) {
      Object.assign(found, input.properties, { updatedAt: now() });
      upserted.push(found);
    } else {
      const newProspect = {
        id: randomUUID(),
        ...input.properties,
        [input.idProperty]: input.id,
        createdAt: now(),
        updatedAt: now(),
      };
      prospects.push(newProspect);
      upserted.push(newProspect);
    }
  }
  saveJson(prospectsFile, prospects);
  res.status(200).json({ ok: true, prospects: upserted });
});

// POST /marketing/v3/marketing-events/:objectId/attendance/:subscribeState/email-create
let eventAttendance = loadJson(eventAttendanceFile, {});
app.post(
  "/marketing/v3/marketing-events/:objectId/attendance/:subscribeState/email-create",
  errorControlMiddleware,
  (req, res) => {
    const { objectId, subscribeState } = req.params;
    const inputs = req.body.inputs || [];
    if (!eventAttendance[objectId]) eventAttendance[objectId] = [];
    for (const input of inputs) {
      eventAttendance[objectId].push({
        email: input.email,
        subscribeState,
        properties: input.properties || {},
        interactionDateTime: input.interactionDateTime || now(),
      });
    }
    saveJson(eventAttendanceFile, eventAttendance);
    res.status(200).json({ ok: true, attendance: eventAttendance[objectId] });
  },
);

// ========== CONTROL API (for E2E tests) ==========
// GET /mock-control/status : voir l'état actuel du mock
app.get("/__mock-control/status", (req, res) => {
  res.json({
    chaos: process.env.CHAOS_ENABLED,
    errorMode: errorMode,
    timeoutMode: timeoutMode,
    timestamp: new Date().toISOString(),
  });
});

// POST /mock-control/error/enable : activer un mode d'erreur
app.post("/__mock-control/error/enable", json(), (req, res) => {
  const { type, code, message, propertyName } = req.body;

  if (!["validation", "unauthorized", "server_error"].includes(type)) {
    return res.status(400).json({
      error: "Invalid error type. Must be 'validation', 'unauthorized', or 'server_error'",
    });
  }

  errorMode = {
    enabled: true,
    type,
    code: code || null,
    message: message || null,
    propertyName: propertyName || null,
  };

  console.log(`[MOCK] Error mode enabled: ${type}`);
  res.json({
    ok: true,
    message: `Error mode enabled: ${type}`,
    errorMode,
  });
});

// POST /mock-control/timeout/enable : activer un timeout automatique
app.get("/__mock-control/timeout/enable", (req, res) => {
  timeoutMode = {
    enabled: true,
  };

  console.log(`[MOCK] Timeout mode enabled`);
  res.json({
    ok: true,
    message: `Timeout mode enabled`,
  });
});

// POST /mock-control/timeout/enable : désactiver un timeout automatique
app.get("/__mock-control/timeout/disable", (req, res) => {
  timeoutMode = {
    enabled: false,
  };

  console.log(`[MOCK] Timeout mode disabled`);
  res.json({
    ok: true,
    message: `Timeout mode disabled`,
  });
});

// POST /mock-control/error/disable : désactiver le mode erreur
app.post("/__mock-control/error/disable", (req, res) => {
  errorMode = {
    enabled: false,
    type: null,
    code: null,
    message: null,
  };

  console.log("[MOCK] Error mode disabled");
  res.json({
    ok: true,
    message: "Error mode disabled",
  });
});

// POST /mock-control/reset : réinitialiser le mock
app.post("/__mock-control/reset", (req, res) => {
  // Close any pending responses from timeout mode by destroying sockets
  // This prevents duplicate responses and confuses axios
  for (const pendingRes of pendingResponses) {
    try {
      if (pendingRes.socket && !pendingRes.socket.destroyed) {
        pendingRes.socket.destroy();
      }
    } catch (e) {
      // ignore
      console.error(e)
    }
  }
  pendingResponses = [];
  
  // Give a small delay for pending socket errors to be handled
  // This prevents "unhandled" errors from being reported
  setImmediate(() => {
    errorMode = {
      enabled: false,
      type: null,
      code: null,
      message: null,
    };
    timeoutMode = {
      enabled: false,
    };
  });
  
  prospects = [];
  eventAttendance = {};
  //saveJson(prospectsFile, prospects);
  //saveJson(eventAttendanceFile, eventAttendance);

  console.log("[MOCK] Reset complete");
  res.json({
    ok: true,
    message: "Mock reset to initial state",
  });
});

// GET /__mock-control/prospects : récupérer la liste en mémoire des prospects
app.get("/__mock-control/prospects", (req, res) => {
  res.json(prospects);
});

app.get("/health", (req, res) => {
  res.json({ ok: true, exhibitions: exhibitions.length });
});

export default app;
