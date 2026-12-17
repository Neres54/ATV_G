/** Os adapters better-sqlite3, agrupados para a raiz de composição. */
import { SqliteEncountersRepository } from "./encounters.repository";
import { SqliteMedicationsRepository } from "./medications.repository";
import { SqlitePatientsRepository } from "./patients.repository";

export const patientsRepository = new SqlitePatientsRepository();
export const encountersRepository = new SqliteEncountersRepository();
export const medicationsRepository = new SqliteMedicationsRepository();
