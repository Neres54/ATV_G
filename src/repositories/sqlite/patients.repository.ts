/**
 * ADAPTER better-sqlite3 de Patient.
 * Único lugar (junto dos irmãos desta pasta) que pode importar o
 * driver. Todo o SQL e a tradução snake_case -> camelCase moram aqui.
 */
import { db } from "../../database";
import type { NewPatient, Patient, PatientsRepository } from "../patients.repository";

type PatientRow = {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  photo_url: string | null;
  active: number;
};

/** Tradução banco -> API. O formato interno NUNCA vaza na resposta. */
function toPatient(row: PatientRow): Patient {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    nationalId: row.national_id,
    photoUrl: row.photo_url,
    active: row.active === 1,
  };
}

const SELECT = "SELECT id, name, birth_date, national_id, photo_url, active FROM patients";

export class SqlitePatientsRepository implements PatientsRepository {
  async findAll(): Promise<Patient[]> {
    const rows = db.prepare(`${SELECT} ORDER BY name`).all() as PatientRow[];
    return rows.map(toPatient);
  }

  async findById(id: number): Promise<Patient | undefined> {
    const row = db.prepare(`${SELECT} WHERE id = ?`).get(id) as PatientRow | undefined;
    return row ? toPatient(row) : undefined;
  }

  async findByNationalId(cns: string): Promise<Patient | undefined> {
    const row = db.prepare(`${SELECT} WHERE national_id = ?`).get(cns) as PatientRow | undefined;
    return row ? toPatient(row) : undefined;
  }

  async create(input: NewPatient): Promise<number> {
    // Os `?` são a diferença entre dado e código: o conteúdo de
    // `name` JAMAIS será interpretado como comando SQL.
    const result = db
      .prepare(
        `INSERT INTO patients (name, birth_date, national_id, active)
         VALUES (?, ?, ?, 1)`,
      )
      .run(input.name, input.birthDate, input.nationalId);
    return Number(result.lastInsertRowid);
  }

  async updatePhoto(id: number, photoUrl: string): Promise<void> {
    db.prepare("UPDATE patients SET photo_url = ? WHERE id = ?").run(photoUrl, id);
  }
}
