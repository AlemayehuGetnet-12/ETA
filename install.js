#!/usr/bin/env node
/**
 * ETA Platform — Dependency Installer
 * Run once from the project root:   node install.js
 */
const { spawnSync } = require("child_process");
const path = require("path");
const fs   = require("fs");

const IS_WIN = process.platform === "win32";
const NPM    = IS_WIN ? "npm.cmd" : "npm";
const ROOT   = __dirname;

function install(dir) {
  const label = path.basename(dir);
  console.log(`\n${"─".repeat(50)}`);
  console.log(`📦  Installing ${label} dependencies…`);
  console.log(`${"─".repeat(50)}`);

  const result = spawnSync(NPM, ["install", "--legacy-peer-deps", "--no-audit", "--no-fund"], {
    cwd: dir,
    stdio: "inherit",        // ← live output directly to your terminal
    shell: IS_WIN,
    env: { ...process.env, npm_config_progress: "false" },
  });

  if (result.status !== 0) {
    console.error(`\n❌  ${label} install failed (exit ${result.status})`);
    process.exit(result.status ?? 1);
  }
  console.log(`\n✅  ${label} installed\n`);
}

install(path.join(ROOT, "backend"));
install(path.join(ROOT, "frontend"));

console.log(`
╔══════════════════════════════════════════════════════╗
║   ✅  ETA Platform — All packages installed!         ║
╠══════════════════════════════════════════════════════╣
║                                                      ║
║  STEP 1 — Set up the database (once):               ║
║    cd backend                                        ║
║    npx prisma migrate dev --name init                ║
║    node prisma/seed.js                              ║
║                                                      ║
║  STEP 2 — Start backend (Terminal 1):               ║
║    cd backend                                        ║
║    npm run dev                                       ║
║    → http://localhost:4000                           ║
║    → http://localhost:4000/api/docs  (Swagger)       ║
║                                                      ║
║  STEP 3 — Start frontend (Terminal 2):              ║
║    cd frontend                                       ║
║    npm run dev                                       ║
║    → http://localhost:5173                           ║
║                                                      ║
║  Demo login: admin@eta.gov.et / Admin@1234           ║
║  Or use the one-click role switcher on /login        ║
╚══════════════════════════════════════════════════════╝
`);
