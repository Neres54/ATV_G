/**
 * ============================================================
 * Raiz de composição — o ÚNICO lugar que sabe qual adapter
 * está por trás de cada port.
 * ------------------------------------------------------------
 * Monta o grafo: repository -> service. Controllers importam os
 * services já montados daqui. Trocar o motor de persistência é
 * mudar a escolha NESTE arquivo; nenhum service é tocado.
 *
 * PERSISTENCE=prisma (padrão) | sqlite (adapter better-sqlite3)
 * ============================================================
 */
import { createEncountersService } from "./services/encounters.service";
import { createMedicationsService } from "./services/medications.service";
import { createPatientsService } from "./services/patients.service";

// import() dinâmico: só o adapter escolhido é carregado (o do SQLite
// abre o arquivo do banco ao ser importado; o Prisma, uma conexão).
const adapters =
  process.env.PERSISTENCE === "sqlite"
    ? await import("./repositories/sqlite")
    : await import("./repositories/prisma");

export const patientsService = createPatientsService(adapters.patientsRepository);
export const encountersService = createEncountersService(
  adapters.encountersRepository,
  patientsService,
);
export const medicationsService = createMedicationsService(
  adapters.medicationsRepository,
  encountersService,
);
