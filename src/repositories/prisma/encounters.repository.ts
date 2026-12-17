/** ADAPTER Prisma de Encounter — mesma interface do adapter SQLite. */
import { prisma } from "./client";
import type { Encounter, EncountersRepository, NewEncounter } from "../encounters.repository";

type EncounterRecord = {
  id: number;
  patientId: number;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

function toEncounter(record: EncounterRecord): Encounter {
  return {
    id: record.id,
    patientId: record.patientId,
    startedAt: record.startedAt,
    chiefComplaint: record.chiefComplaint,
    notes: record.notes,
  };
}

export class PrismaEncountersRepository implements EncountersRepository {
  async findByPatientId(patientId: number): Promise<Encounter[]> {
    const records = await prisma.encounter.findMany({
      where: { patientId },
      orderBy: { startedAt: "desc" },
    });
    return records.map(toEncounter);
  }

  async findById(id: number): Promise<Encounter | undefined> {
    const record = await prisma.encounter.findUnique({ where: { id } });
    return record ? toEncounter(record) : undefined;
  }

  async create(patientId: number, input: NewEncounter): Promise<number> {
    const created = await prisma.encounter.create({
      data: {
        patientId,
        startedAt: input.startedAt,
        chiefComplaint: input.chiefComplaint,
        notes: input.notes,
      },
    });
    return created.id;
  }
}
