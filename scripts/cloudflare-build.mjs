import { spawnSync } from "node:child_process";
const result = spawnSync("npm", ["run", "cf:build:adapter"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, TFL_CLOUDFLARE: "1" },
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
