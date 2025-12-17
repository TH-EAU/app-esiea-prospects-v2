import "dotenv/config";

import app from "./app.js";

// ---------- Options via CLI/env ----------
const argv = process.argv.slice(2);
const CHAOS_ENABLED =
  argv.includes("--chaos") || process.env.CHAOS === "1" || process.env.CHAOS === "true";
process.env.CHAOS = CHAOS_ENABLED;
const CHAOS_MAX_LATENCY = Number(process.env.CHAOS_MAX_LATENCY ?? 500); // ms
const CHAOS_P500 = Number(process.env.CHAOS_P500 ?? 0.1); // prob 500
const CHAOS_P401 = Number(process.env.CHAOS_P401 ?? 0.0); // prob 401

// starts
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`\n📡 Mock HubSpot API on http://localhost:${PORT}`);
  console.log(`${CHAOS_ENABLED ? "🌪️  CHAOS MODE ENABLED" : "✅ Normal mode"}`);
  if (CHAOS_ENABLED) {
    console.log(
      `   Latency: 0-${CHAOS_MAX_LATENCY}ms | P(500)=${CHAOS_P500} | P(401)=${CHAOS_P401}`,
    );
  }
  console.log(`\n🎛️  Control API:`);
  console.log(`   GET  /__mock-control/status           - Get mock status`);
  console.log(`   POST /__mock-control/error/enable     - Enable error mode`);
  console.log(`   POST /__mock-control/error/disable    - Disable error mode`);
  console.log(`   POST /__mock-control/reset            - Reset mock data\n`);
});
