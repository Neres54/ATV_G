/** ADAPTER Prisma de MedicationRequest — mesma interface do adapter SQLite. */
import { prisma } from "./client";
import type {
  MedicationRequest,
  MedicationsRepository,
  NewMedicationRequest,
} from "../medications.repository";

type MedicationRecord = {
  id: number;
  encounterId: number;
  medication: string;
  dosage: string;
};

function toMedication(record: MedicationRecord): MedicationRequest {
  return {
    id: record.id,
    encounterId: record.encounterId,
    medication: record.medication,
    dosage: record.dosage,
  };
}

export class PrismaMedicationsRepository implements MedicationsRepository {
  async findByEncounterId(encounterId: number): Promise<MedicationRequest[]> {
    const records = await prisma.medicationRequest.findMany({
      where: { encounterId },
      orderBy: { id: "asc" },
    });
    return records.map(toMedication);
  }

  async create(encounterId: number, input: NewMedicationRequest): Promise<MedicationRequest> {
    const created = await prisma.medicationRequest.create({
      data: { encounterId, medication: input.medication, dosage: input.dosage },
    });
    return toMedication(created);
  }
}
