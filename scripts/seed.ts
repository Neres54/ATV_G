/**
 * Seed dos dados fictícios (database/seed.sql). É o comando que o
 * `prisma migrate reset` executa depois de aplicar as migrations
 * (package.json -> "prisma": { "seed": ... }).
 *
 * Script de infraestrutura: abre a PRÓPRIA conexão em vez de importar
 * o `db` da aplicação (nada fora de src/repositories/ usa o `db` do app).
 */
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const conn = new Database(join(process.cwd(), "database", "prontuario.db"));
conn.pragma("foreign_keys = ON");
conn.exec(readFileSync(join(process.cwd(), "database", "seed.sql"), "utf8"));

const total = conn.prepare("SELECT COUNT(*) AS total FROM patients").get() as { total: number };
console.log(`Seed aplicado. Pacientes: ${total.total}`);
conn.close();
