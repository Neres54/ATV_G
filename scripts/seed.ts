/**
 * Seed dos dados fictícios (database/seed.sql). É o comando que o
 * `prisma migrate reset` executa depois de aplicar as migrations
 * (package.json -> "prisma": { "seed": ... }).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { db } from "../src/database";

db.exec(readFileSync(join(process.cwd(), "database", "seed.sql"), "utf8"));

const total = db.prepare("SELECT COUNT(*) AS total FROM patients").get() as { total: number };
console.log(`Seed aplicado. Pacientes: ${total.total}`);
