#!/usr/bin/env node
import { exec, spawn } from "node:child_process";
import process from "node:process";

const processes = [];

function start(cmd, args, name, options = {}) {
  const child = spawn(cmd, args, {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
    ...options,
  });

  child._name = name;
  processes.push(child);

  child.on("exit", (code) => {
    if (code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

function killAll() {
  for (const p of processes) {
    if (!p.killed) {
      console.log(`🛑 stopping ${p._name}`);
      if (process.platform === `win32`) {
        p.kill();
      } else {
        p.kill(`SIGTERM`);
      }
    }
  }
  //Not terminated ? Kill them !
  setTimeout(() => {
    for (const p of processes) {
      if (!p.killed) {
        console.log(`🧟 Zombie process ${p._name} found, ☢️ nuking`);
        //FIXME : Vite socket must also be killed https://github.com/vitejs/vite/discussions/12419
        if (process.platform === `win32`) {
          exec(`taskkill /pid ${p.pid} /f /t`);
        } else {
          p.kill(`SIGKILL`);
        }
      }
    }
  }, 2000);
}

async function waitFor(url, timeout = 60_000) {
  const { default: waitOn } = await import("wait-on");
  await waitOn({
    resources: [url],
    timeout,
  });
}

async function main() {
  try {
    console.log("🚀 starting a11y environment (e2e mode)");

    // Hubspot mock
    start("pnpm", ["start:e2e"], "hubspot-mock", { cwd: "hubspot-mock" });

    // API proxy / backend
    start("pnpm", ["start:e2e"], "server", { cwd: "server" });

    // Frontend (vite e2e mode)
    start("pnpm", ["dev:e2e"], "frontend");

    console.log("⏳ waiting for the 3 instances...");
    await waitFor("http://127.0.0.1:5173/app/");
    await waitFor("http://127.0.0.1:3000/version");
    await waitFor("http://127.0.0.1:4000/health");
    console.log("✅ app ready, running pa11y");

    const pa11y = start("pnpm", ["exec", "pa11y-ci", "--config", "pa11y.config.json"], "pa11y");

    await new Promise((resolve, reject) => {
      pa11y.on("exit", (code) =>
        code === 0 ? resolve() : reject(new Error(`❌ pa11y failed (${code})`)),
      );
    });

    console.log("📊 computing a11y score");
    await import("./a11y-score.mjs");
    process.stdout.write("\n");
  } catch (e) {
    console.error(e);
  } finally {
    killAll();
  }
}

// CI / CTRL+C safe
process.on("SIGINT", () => {
  killAll();
  process.exit(1);
});
process.on("SIGTERM", () => {
  killAll();
  process.exit(1);
});

main().catch((err) => {
  console.error(err);
  killAll();
  process.exit(1);
});
