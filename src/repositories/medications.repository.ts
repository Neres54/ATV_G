/** PORT de MedicationRequest (a prescrição de um atendimento). */
export type MedicationRequest = {
  id: number;
  encounterId: number;
  medication: string;
  dosage: string;
};

export type NewMedicationRequest = {
  medication: string;
  dosage: string;
};

export interface MedicationsRepository {
  findByEncounterId(encounterId: number): Promise<MedicationRequest[]>;
  create(encounterId: number, input: NewMedicationRequest): Promise<MedicationRequest>;
}
