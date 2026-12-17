/**
 * Service de Encounter. Recebe o repository (port) e o service de
 * Patient (para o 404 de "paciente não existe") — nunca o banco.
 */
import { NotFoundError } from "../errors/HttpError";
import type { EncountersRepository } from "../repositories/encounters.repository";
import type { CreateEncounterInput } from "../validation/encounters.schemas";
import type { PatientsService } from "./patients.service";

export function createEncountersService(
  encounters: EncountersRepository,
  patientsService: PatientsService,
) {
  async function getEncounterById(id: number) {
    const encounter = await encounters.findById(id);
    if (!encounter) {
      throw new NotFoundError("Atendimento não encontrado.");
    }
    return encounter;
  }

  return {
    async listEncountersByPatient(patientId: number) {
      await patientsService.getPatientById(patientId); // 404 se o paciente não existe
      return encounters.findByPatientId(patientId);
    },

    getEncounterById,

    async createEncounter(patientId: number, input: CreateEncounterInput) {
      await patientsService.getPatientById(patientId);
      const id = await encounters.create(patientId, {
        startedAt: input.startedAt,
        chiefComplaint: input.chiefComplaint,
        notes: input.notes ?? null,
      });
      return getEncounterById(id);
    },
  };
}

export type EncountersService = ReturnType<typeof createEncountersService>;
