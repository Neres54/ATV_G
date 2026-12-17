/**
 * ============================================================
 * Raiz de composição — o ÚNICO lugar que sabe qual adapter
 * está por trás de cada port.
 * ------------------------------------------------------------
 * Monta o grafo: repository -> service. Controllers importam os
 * services já montados daqui. Trocar o motor de persistência é
 * mudar UMA linha neste arquivo; nenhum service é tocado.
 * ============================================================
 */
import {
  encountersRepository,
  medicationsRepository,
  patientsRepository,
} from "./repositories/sqlite";
import { createEncountersService } from "./services/encounters.service";
import { createMedicationsService } from "./services/medications.service";
import { createPatientsService } from "./services/patients.service";

export const patientsService = createPatientsService(patientsRepository);
export const encountersService = createEncountersService(encountersRepository, patientsService);
export const medicationsService = createMedicationsService(medicationsRepository, encountersService);
