# IA.md — registro de condução (Atividade G · Nível 1)

> Antes de entregar: rode `npm run gate` na SUA máquina, substitua as evidências abaixo pela SUA saída,
> preencha "O que EU decidi" e registre uma revisão adversarial real com pelo menos 1 achado recusado.

## Tarefa: camada Repository (ARQ-1..5) · Trilha: ARQ · Rota: chat
- **Ferramenta/modelo:** Claude (chat)
- **Prompt (C-P-T-R-F-A):**
  - Contexto: Express 5 + TypeScript; SQL e tradução snake→camel dentro dos services; `npm run arch` com 2 violações.
  - Papel: dev sênior de backend.
  - Tarefa: extrair port + adapter SQLite de Patient, Encounter e MedicationRequest; corrigir as 2 violações.
  - Restrições: não alterar `tests/`, `public/`, `gate.sh`; sem libs novas.
  - Formato: arquivos completos.
  - Aceitação: `npm run gate` verde, `tests/` sem diff.
- **Evidência de pronto:** ver bloco "Gate" abaixo.
- **Revisão adversarial:** (preencher: achados aceitos × recusados, com motivo)
- **O que EU decidi:** (preencher)

## Tarefa: régua sobe (ARQ-6) · Trilha: ARQ · Rota: chat
- **Evidência:** teste negativo — `import { db } from "../database"` em um service → `error so-repositories-importam-o-driver: src/services/... → src/database.ts`; removido o import, a régua volta a verde.
- **O que EU decidi:** (preencher)

## Tarefa: Prisma atrás da interface (ORM-1..5) · Trilha: ORM · Rota: chat
- **Evidência:** serviços e testes sem diff ao trocar o adapter. **Limite honesto:** o ambiente do chat não alcançava os binários do Prisma; os adapters Prisma foram conferidos por tipos e pela régua, e a execução real deve ser feita por você (`npx prisma generate && npm run db:reset && npm run gate`) e colada aqui.
- **Tarefa que deu errado (dado, não vergonha):** um `git checkout` usado para desfazer um teste negativo apagou uma edição não commitada de `medications.service.ts`; foi recriada. Lição: teste negativo em arquivo temporário.
- **O que EU decidi:** (preencher)

## Gate (saída real do terminal, ambiente do chat, PERSISTENCE=sqlite)
```
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok
▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (43 modules, 79 dependencies cruised)
✔ regras de dependência respeitadas
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
# tests 17
# pass 10
# fail 0
# skipped 7
✔ testes verdes
▶ 4/4 Segredos no repositório (gitleaks)
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
