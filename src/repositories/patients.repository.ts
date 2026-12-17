/**
 * PORT de Patient — o contrato que o service enxerga.
 * ------------------------------------------------------------
 * Descreve NECESSIDADE ("preciso achar um paciente pelo CNS"),
 * não tecnologia. Por isso tudo é assíncrono: um banco de rede ou
 * o Prisma são assíncronos, e se o contrato fosse síncrono a troca
 * de motor vazaria para o service (era exatamente o que a trilha
 * ORM prova que NÃO pode acontecer).
 *
 * O formato devolvido já é o da API (camelCase, active boolean):
 * a tradução do formato do banco mora no ADAPTER, nunca aqui fora.
 */
export type Patient = {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: boolean;
};

export type NewPatient = {
  name: string;
  birthDate: string;
  nationalId: string;
};

export interface PatientsRepository {
  findAll(): Promise<Patient[]>;
  findById(id: number): Promise<Patient | undefined>;
  findByNationalId(cns: string): Promise<Patient | undefined>;
  /** Devolve o id gerado pelo banco. */
  create(input: NewPatient): Promise<number>;
  updatePhoto(id: number, photoUrl: string): Promise<void>;
}
