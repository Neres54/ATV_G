/** PORT de Encounter (o atendimento). Mesmo gesto do Patient. */
export type Encounter = {
  id: number;
  patientId: number;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

export type NewEncounter = {
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

export interface EncountersRepository {
  /** Mais recente primeiro. */
  findByPatientId(patientId: number): Promise<Encounter[]>;
  findById(id: number): Promise<Encounter | undefined>;
  /** Devolve o id gerado pelo banco. */
  create(patientId: number, input: NewEncounter): Promise<number>;
}
