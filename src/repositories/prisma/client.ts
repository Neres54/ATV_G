/**
 * O ÚNICO PrismaClient do sistema. Só a camada de repositories
 * importa @prisma/client (regra ARQ-6 do dependency-cruiser).
 * DATABASE_URL vem do .env (relativo a prisma/schema.prisma).
 */
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
