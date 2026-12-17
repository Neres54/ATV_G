/**
 * ============================================================
 * Service de Patient — a camada que DECIDE.
 * ------------------------------------------------------------
 * Aqui moram as regras de negócio. Nada de req/res, nada de SQL:
 * o service conhece apenas a INTERFACE PatientsRepository (o port)
 * e a recebe pronta de fora (injeção de dependência) — por isso
 * trocar o motor de persistência nunca chega até este arquivo.
 * ============================================================
 */
import { ConflictError, NotFoundError } from "../errors/HttpError";
import type { PatientsRepository } from "../repositories/patients.repository";
import type { CreatePatientInput } from "../validation/patients.schemas";

export function createPatientsService(patients: PatientsRepository) {
  async function getPatientById(id: number) {
    const patient = await patients.findById(id);
    if (!patient) {
      // "Não encontrei" não é problema do servidor: é 404, não 500.
      throw new NotFoundError("Paciente não encontrado.");
    }
    return patient;
  }

  return {
    listPatients() {
      return patients.findAll();
    },

    getPatientById,

    async createPatient(input: CreatePatientInput) {
      // Invariante N1: CNS único. Deixar o INSERT estourar viraria um
      // 500 mentiroso — o servidor está ótimo; o dado é que repetiu.
      if (await patients.findByNationalId(input.nationalId)) {
        throw new ConflictError("Já existe um paciente com este CNS.");
      }
      const id = await patients.create(input);
      return getPatientById(id);
    },

    async setPatientPhoto(id: number, photoUrl: string) {
      await getPatientById(id); // garante o 404 antes de gravar
      await patients.updatePhoto(id, photoUrl);
      return getPatientById(id);
    },
  };
}

export type PatientsService = ReturnType<typeof createPatientsService>;
