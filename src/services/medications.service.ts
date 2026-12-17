/**
 * Service de MedicationRequest (a prescrição de um atendimento).
 *
 * Recebe o ID já traduzido pelo controller — jamais o `Request`
 * do Express (era a violação plantada: o domínio não sabe que a
 * web existe).
 */
import type { MedicationsRepository } from "../repositories/medications.repository";
import type { CreateMedicationInput } from "../validation/medications.schemas";
import type { EncountersService } from "./encounters.service";

export function createMedicationsService(
  medications: MedicationsRepository,
  encountersService: EncountersService,
) {
  return {
    async listMedicationsByEncounter(encounterId: number) {
      await encountersService.getEncounterById(encounterId); // 404 se não existe
      return medications.findByEncounterId(encounterId);
    },

    async createMedication(encounterId: number, input: CreateMedicationInput) {
      await encountersService.getEncounterById(encounterId);
      return medications.create(encounterId, input);
    },
  };
}

export type MedicationsService = ReturnType<typeof createMedicationsService>;
