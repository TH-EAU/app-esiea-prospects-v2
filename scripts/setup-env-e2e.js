import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

function generateEnv(example, out, replacements = {}) {
  let content = fs.readFileSync(example, "utf-8");
  for (const [key, value] of Object.entries(replacements)) {
    content = content.replace(new RegExp(`${key}=.*`, "g"), `${key}=${value}`);
  }
  fs.writeFileSync(out, content);
}

function ensureMockData() {
  const src = path.join("hubspot-mock", "fixtures", "exhibitions.json");
  const destDir = path.join("hubspot-mock", "data");
  const dest = path.join(destDir, "exhibitions.json");

  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  fs.copyFileSync(src, dest);
  console.log("[E2E] exhibitions.json injected into hubspot-mock/data");
}

ensureMockData();

const fake_hubspot_token = randomUUID();
const fake_namespace = randomUUID();

generateEnv("hubspot-mock/.env.example", "hubspot-mock/.env.e2e", {
  FAKE_ACCESS_TOKEN: `"${fake_hubspot_token}"`,
  E2E:"true"
});

generateEnv("server/.env.example", "server/.env.e2e", {
  HUBSPOT_ACCESS_TOKEN: `"${fake_hubspot_token}"`,
  UUID_NAMESPACE: `"${fake_namespace}"`,
  E2E:"true"
});

generateEnv(".env.example", ".env.e2e", {
  VITE_UUID_NAMESPACE: `"${fake_namespace}"`,
  E2E:"true"
});

console.log("[E2E] .e2e.env files generated");
