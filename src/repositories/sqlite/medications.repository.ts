/** ADAPTER better-sqlite3 de MedicationRequest. */
import { db } from "../../database";
import type {
  MedicationRequest,
  MedicationsRepository,
  NewMedicationRequest,
} from "../medications.repository";

type MedicationRow = {
  id: number;
  encounter_id: number;
  medication: string;
  dosage: string;
};

function toMedication(row: MedicationRow): MedicationRequest {
  return {
    id: row.id,
    encounterId: row.encounter_id,
    medication: row.medication,
    dosage: row.dosage,
  };
}

const SELECT = "SELECT id, encounter_id, medication, dosage FROM medication_requests";

export class SqliteMedicationsRepository implements MedicationsRepository {
  async findByEncounterId(encounterId: number): Promise<MedicationRequest[]> {
    const rows = db
      .prepare(`${SELECT} WHERE encounter_id = ? ORDER BY id`)
      .all(encounterId) as MedicationRow[];
    return rows.map(toMedication);
  }

  async create(encounterId: number, input: NewMedicationRequest): Promise<MedicationRequest> {
    const result = db
      .prepare(
        `INSERT INTO medication_requests (encounter_id, medication, dosage)
         VALUES (?, ?, ?)`,
      )
      .run(encounterId, input.medication, input.dosage);
    const row = db.prepare(`${SELECT} WHERE id = ?`).get(result.lastInsertRowid) as MedicationRow;
    return toMedication(row);
  }
}
