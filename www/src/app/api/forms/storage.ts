// Archivos de los formularios en FORMS_DIR (en Docker, el volumen forms-data). Sólo servidor.
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const file = (name: string) => path.resolve(/* turbopackIgnore: true */ process.env.FORMS_DIR || "./data", name);

export async function appendJsonl(name: string, row: unknown): Promise<void> {
  const target = file(name);
  await mkdir(path.dirname(target), { recursive: true });
  await appendFile(target, JSON.stringify(row) + "\n", "utf8");
}

/** Filas del archivo; vacío si no existe. Las líneas dañadas se omiten. */
export async function readJsonl<T>(name: string): Promise<T[]> {
  let raw: string;
  try {
    raw = await readFile(file(name), "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
  return raw.split("\n").flatMap((line) => {
    if (!line.trim()) return [];
    try {
      return [JSON.parse(line) as T];
    } catch {
      console.error(`[forms] Línea dañada en ${name}: se omite.`);
      return [];
    }
  });
}

/** Reemplaza el archivo completo de una vez (sin estados intermedios si el proceso se corta). */
export async function writeJsonl(name: string, rows: unknown[]): Promise<void> {
  const target = file(name);
  await writeFile(`${target}.tmp`, rows.map((r) => JSON.stringify(r) + "\n").join(""), "utf8");
  await rename(`${target}.tmp`, target);
}
