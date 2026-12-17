/**
 * Controller de Encounter.
 *
 * (ARQ-5) Antes, este controller consultava o banco direto só
 * para checar "o paciente existe?". Essa checagem JÁ é do service
 * (404 em listEncountersByPatient): o controller só traduz.
 */
import type { Request, Response } from "express";
import { encountersService } from "../container";

export async function listByPatient(request: Request, response: Response) {
  const encounters = await encountersService.listEncountersByPatient(Number(request.params.id));
  response.status(200).json(encounters);
}

export async function create(request: Request, response: Response) {
  const created = await encountersService.createEncounter(
    Number(request.params.id),
    request.body,
  );
  response.status(201).json(created);
}
