/**
 * ADAPTER Prisma de Patient (ORM-3/ORM-4).
 * A MESMA interface do adapter SQLite: o service não percebe a troca.
 * O @map do schema já entrega camelCase; o que continua sendo
 * NOSSO é a tradução active 0/1 -> boolean.
 */
import { prisma } from "./client";
import type { NewPatient, Patient, PatientsRepository } from "../patients.repository";

type PatientRecord = {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: number;
};

function toPatient(record: PatientRecord): Patient {
  return {
    id: record.id,
    name: record.name,
    birthDate: record.birthDate,
    nationalId: record.nationalId,
    photoUrl: record.photoUrl,
    active: record.active === 1,
  };
}

export class PrismaPatientsRepository implements PatientsRepository {
  async findAll(): Promise<Patient[]> {
    const records = await prisma.patient.findMany({ orderBy: { name: "asc" } });
    return records.map(toPatient);
  }

  async findById(id: number): Promise<Patient | undefined> {
    const record = await prisma.patient.findUnique({ where: { id } });
    return record ? toPatient(record) : undefined;
  }

  async findByNationalId(cns: string): Promise<Patient | undefined> {
    const record = await prisma.patient.findUnique({ where: { nationalId: cns } });
    return record ? toPatient(record) : undefined;
  }

  async create(input: NewPatient): Promise<number> {
    const created = await prisma.patient.create({
      data: { name: input.name, birthDate: input.birthDate, nationalId: input.nationalId, active: 1 },
    });
    return created.id;
  }

  async updatePhoto(id: number, photoUrl: string): Promise<void> {
    await prisma.patient.update({ where: { id }, data: { photoUrl } });
  }
}
