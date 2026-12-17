/**
 * Recria o banco SEM o Prisma CLI: apaga as tabelas, aplica as
 * migrations de prisma/migrations/*  (a MESMA fonte de verdade do
 * `prisma migrate reset`, em ordem) e roda o seed.
 *
 * Caminho oficial (invariante OP-1):   npm run db:reset
 * Este script (npm run db:reset:legacy) existe para ambientes sem
 * os binários do Prisma e para PERSISTENCE=sqlite. Ele NÃO cria a
 * tabela _prisma_migrations — se for usar o Prisma depois, prefira
 * `npm run db:reset`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { db, DATABASE_FILE } from "../src/database";

db.pragma("foreign_keys = OFF");
const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
  .all() as { name: string }[];
for (const { name } of tables) {
  db.exec(`DROP TABLE IF EXISTS "${name}"`);
}
db.pragma("foreign_keys = ON");

const migrationsDir = join(process.cwd(), "prisma", "migrations");
const folders = readdirSync(migrationsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b));

for (const folder of folders) {
  db.exec(readFileSync(join(migrationsDir, folder, "migration.sql"), "utf8"));
  console.log(`migration aplicada: ${folder}`);
}

await import("./seed");

console.log(`Banco recriado em ${DATABASE_FILE}`);
