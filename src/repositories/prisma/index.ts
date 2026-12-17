/** Os adapters Prisma, agrupados para a raiz de composição. */
import { PrismaEncountersRepository } from "./encounters.repository";
import { PrismaMedicationsRepository } from "./medications.repository";
import { PrismaPatientsRepository } from "./patients.repository";

export const patientsRepository = new PrismaPatientsRepository();
export const encountersRepository = new PrismaEncountersRepository();
export const medicationsRepository = new PrismaMedicationsRepository();
