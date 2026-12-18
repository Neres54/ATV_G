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
 *
 * Abre a PRÓPRIA conexão (nada fora de src/repositories/ importa o `db` do app).
 */
import Database from "better-sqlite3";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DATABASE_FILE = join(process.cwd(), "database", "prontuario.db");
const conn = new Database(DATABASE_FILE);

conn.pragma("foreign_keys = OFF");
const tables = conn
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
  .all() as { name: string }[];
for (const { name } of tables) {
  conn.exec(`DROP TABLE IF EXISTS "${name}"`);
}
conn.pragma("foreign_keys = ON");

const migrationsDir = join(process.cwd(), "prisma", "migrations");
const folders = readdirSync(migrationsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b));

for (const folder of folders) {
  conn.exec(readFileSync(join(migrationsDir, folder, "migration.sql"), "utf8"));
  console.log(`migration aplicada: ${folder}`);
}
conn.close();

await import("./seed");

console.log(`Banco recriado em ${DATABASE_FILE}`);
