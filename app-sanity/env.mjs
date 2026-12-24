// Ejecuta un comando con las variables de `.env.local`: `node env.mjs <script.js> [args]`.
// Sanity sólo publica variables SANITY_STUDIO_*: aquí se derivan de las comunes.
// En Docker no existe ese archivo y las variables llegan como argumentos de construcción.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL(".env.local", import.meta.url));
if (existsSync(file)) process.loadEnvFile(file);
process.env.SANITY_STUDIO_PROJECT_ID ||= process.env.SANITY_PROJECT_ID || "";
process.env.SANITY_STUDIO_DATASET ||= process.env.SANITY_DATASET || "production";

const { status } = spawnSync(process.execPath, process.argv.slice(2), { stdio: "inherit" });
process.exit(status ?? 1);
