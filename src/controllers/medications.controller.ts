/**
 * Controller de MedicationRequest.
 *
 * (ARQ-4) O controller extrai o id do Request e entrega ao service
 * um número — o service não sabe que existe um Request.
 */
import type { Request, Response } from "express";
import { medicationsService } from "../container";

export async function listByEncounter(request: Request, response: Response) {
  const medications = await medicationsService.listMedicationsByEncounter(
    Number(request.params.encounterId),
  );
  response.status(200).json(medications);
}

export async function create(request: Request, response: Response) {
  const created = await medicationsService.createMedication(
    Number(request.params.encounterId),
    request.body,
  );
  response.status(201).json(created);
}
