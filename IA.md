# IA.md — registro de condução · Atividade G (Nível 1: ARQ + ORM)

**Escopo entregue:** Nível 1. A trilha AUTH (Nível 2) e o Nível 3 não foram entregues.
**Rota usada:** chat (Claude), com validação V.E.R.M. e o "Done when" sempre sendo `npm run gate`.
**Como li a atividade antes de agir:** li os slides de conteúdo, o PDF da atividade, o deck de condução e o código do projeto (clone do repositório), rodei o gate para ver a luz vermelha de partida e só então pedi mudanças, em fatias pequenas: primeiro as interfaces, depois cada service, depois a régua, depois o Prisma.

---

## Tarefa: Extrair a camada Repository (ARQ-1..3) · Trilha: ARQ · Rota: chat
- **Ferramenta/modelo:** Claude (chat)
- **Prompt (C-P-T-R-F-A):**
  - **Contexto:** projeto Express 5 + TypeScript em camadas (Route/Controller/Service). Os services de Patient, Encounter e MedicationRequest têm SQL do better-sqlite3 e a tradução snake_case → camelCase. `npm run arch` chega vermelho com 2 violações.
  - **Papel:** dev sênior de backend, especialista em arquitetura limpa / ports & adapters.
  - **Tarefa:** criar interface (port) e adapter SQLite para os 3 recursos, movendo todo o SQL e a tradução para o adapter; os services passam a receber o repository e perdem o `import { db }`.
  - **Restrições:** não alterar `tests/`, `public/`, `gate.sh`; sem bibliotecas novas; comportamento observável idêntico; controllers só traduzem HTTP.
  - **Formato:** arquivos completos, comentados em português, no tom do projeto.
  - **Aceitação:** `npm run gate` verde (tipos, arquitetura, testes) com `tests/` sem diff.
  - *(Prompt reorganizado no formato C-P-T-R-F-A a partir do pedido feito no chat.)*
- **Evidência de pronto:** ver bloco "Gate" no fim deste arquivo.
- **Revisão adversarial:** ver seção própria abaixo.
- **O que EU decidi:**
  - Tornar os ports **assíncronos** desde o primeiro adapter: o Prisma é assíncrono, e um contrato síncrono faria a troca de motor vazar para o service.
  - Fazer o port devolver o formato **da API** (camelCase, `active` boolean), e não a linha do banco: o port descreve necessidade, não tecnologia, e a tradução fica no adapter.
  - Services como **fábricas** que recebem o repository, com uma única raiz de composição (`src/container.ts`), em vez de um singleton escondido dentro de cada service.

## Tarefa: Corrigir as 2 violações plantadas (ARQ-4 e ARQ-5) · Trilha: ARQ · Rota: chat
- **Ferramenta/modelo:** Claude (chat)
- **Prompt:** *Contexto:* saída do `npm run arch` (`services-nao-conhecem-a-web` em `medications.service.ts → express` e `controllers-nao-tocam-o-banco` em `encounters.controller.ts → database.ts`). *Tarefa:* corrigir sem inverter a seta de dependência. *Restrições:* não editar a régua nem os testes. *Aceitação:* `npm run arch` sem violações e testes verdes.
- **Evidência de pronto:** antes, `x 2 dependency violations`; depois, `✔ no dependency violations found` (ver bloco "Gate").
- **O que EU decidi:**
  - ARQ-4: o service passou a receber o **id** (número) em vez do `Request`; quem lê `request.params` é o controller.
  - ARQ-5: **remover** a checagem de existência do controller, em vez de movê-la: o service já lança 404 em `listEncountersByPatient`, então manter a checagem seria duplicar regra.

## Tarefa: A régua sobe (ARQ-6) · Trilha: ARQ · Rota: chat
- **Ferramenta/modelo:** Claude (chat)
- **Prompt:** *Tarefa:* acrescentar ao `.dependency-cruiser.cjs` a regra "só repositories importam o driver". *Restrições:* só **adicionar**; não alterar nem remover regras existentes. *Aceitação:* `npm run arch` verde e um teste negativo provando que a regra grita.
- **Evidência de pronto (teste negativo, em arquivo temporário e depois removido):**
```
error so-repositories-importam-o-driver: src/services/medications.service.ts → src/database.ts
error so-repositories-importam-o-driver: src/services/tmp-leak.ts → node_modules/@prisma/client/default.js
```
  Removidos os arquivos de teste, a régua voltou a `✔ no dependency violations found`.
- **O que EU decidi:** manter a regra como **adição pura** (`git diff` da régua sem nenhuma linha removida). Excluí o próprio `src/database.ts` como *origem* da regra (`pathNot`), porque ele é o wrapper do driver e importa o `better-sqlite3` por definição; qualquer outro arquivo fora de `repositories` continua sendo acusado. Deixei isso documentado para o corretor poder discordar.

## Tarefa: Prisma atrás da mesma interface (ORM-1..5) · Trilha: ORM · Rota: chat
- **Ferramenta/modelo:** Claude (chat)
- **Prompt (C-P-T-R-F-A, adaptado do deck de condução):**
  - **Contexto:** repositories de Patient/Encounter/MedicationRequest hoje em better-sqlite3 atrás de interfaces; banco SQLite existente, com dados, em snake_case.
  - **Papel:** dev sênior de backend, especialista em Prisma.
  - **Tarefa:** escrever `schema.prisma` equivalente ao `db pull` + `@map/@@map`, a migration baseline e os adapters Prisma implementando EXATAMENTE as mesmas interfaces (camelCase, `active` boolean).
  - **Restrições:** não alterar interfaces, services nem testes; sem `$queryRaw`; sem libs fora do escopo.
  - **Formato:** arquivos completos comentados em português.
  - **Aceitação:** `npm run gate` verde sem tocar em `tests/`; `npm run arch` sem violação nova.
- **Evidência de pronto:** gate verde e `git diff` de `tests/`, `gate.sh` e `public/` vazio (ver bloco "Gate"). Os services e os testes **não mudaram** ao trocar o motor, que é a prova que a atividade pede.
- **Limite registrado com honestidade:** no ambiente do chat o Prisma não conseguiu baixar seus binários, então os adapters Prisma foram conferidos por **tipos e pela régua**, e a execução real contra o Prisma é feita na minha máquina (bloco "Execução com Prisma" no fim).
- **O que EU decidi:**
  - **`DATABASE_URL` = `file:../database/prontuario.db`**: caminhos SQLite do Prisma são relativos à pasta `prisma/`; o valor sugerido (`file:./database/...`) apontaria para um banco vazio dentro de `prisma/`.
  - Manter também o adapter SQLite, escolhido por `PERSISTENCE=prisma|sqlite` **só no container**: permite rodar o projeto sem os binários do Prisma e é a prova de que as interfaces valem o que custaram.
  - `db:reset` oficial passa a ser `prisma migrate reset` (OP-1); o script antigo virou `db:reset:legacy` e aplica as **mesmas** migrations, sem criar um esquema paralelo.

## Tarefa que deu errado (registro obrigatório: é dado, não vergonha)
- **O que aconteceu:** para desfazer um teste negativo da régua usei `git checkout` num arquivo que estava com alterações **não commitadas**; isso restaurou o `medications.service.ts` original (com SQL) e apagou minha versão refatorada.
- **Como foi percebido:** o `git status` não listava mais o arquivo como modificado; o `grep` por `database` em `services/` acusaria o SQL de volta. Recriei o arquivo e o gate voltou a verde.
- **Lição:** testes negativos devem usar **arquivo temporário novo** (foi o que fiz no teste do `@prisma/client`), nunca `checkout` de um arquivo em edição; e commitar antes de experimentar.

---

## Revisão adversarial (roteiro de `docs/code_review.md`)
**Como foi feita:** pedi a revisão ao Claude no chat, na ordem do roteiro (escopo → invariantes → fronteiras → erros → segurança), com evidências de `git diff --stat` e `grep`. Limite: o roteiro recomenda **contexto novo**; esta revisão foi feita na mesma conversa que escreveu o código, então ela é menos independente do que o ideal.

**Evidências coletadas:** o diff toca 30 arquivos, todos dentro do escopo (repositories, services, controllers, container, prisma, scripts, config); `tests/`, `gate.sh`, `public/`, `AGENTS.md`, `INVARIANTES.md` e `database/schema.sql` sem diff; nenhum SQL fora de `src/repositories/sqlite`; nenhum `express` em `services/`; nenhum `res.status` manual fora de controllers/errorHandler; nenhum `catch` vazio; as interpolações em `prepare()` são só o texto fixo do `SELECT` (valores sempre por `?`).

| # | Achado | Veredito | Motivo |
|---|---|---|---|
| 1 | `scripts/seed.ts` e `scripts/reset-db.ts` importavam o `db` da aplicação, fora de `src/repositories/` (critério "nenhum `import { db }` fora de repositories") | **Aceito** | Defeito real contra um critério verificável. Corrigido: os scripts abrem a própria conexão (commit `2fbd256`). |
| 2 | Os adapters Prisma nunca foram executados contra o Prisma real | **Aceito** | Risco concreto: tipos frouxos sem `prisma generate` não provam o comportamento. Ação: rodar `generate` + `db:reset` + gate na minha máquina e colar a saída aqui. |
| 3 | `db:reset:legacy` não cria a tabela `_prisma_migrations` | **Aceito (documentar)** | Quem usar o Prisma depois de rodar o script legado teria migrations "não aplicadas". Já está avisado no cabeçalho do script e no README: o caminho oficial é `npm run db:reset`. |
| 4 | Corrida no CNS: entre o `findByNationalId` e o `create` outro pedido pode inserir o mesmo CNS, e o `UNIQUE` viraria um 500 em vez de 409 | **Recusado** | Fora do escopo de "refatorar sem quebrar": o código original tinha exatamente a mesma janela, e o `INVARIANTES.md` (N1) a documenta, com o `UNIQUE` como última defesa. Corrigir mudaria comportamento observável e exigiria tradução de erro de driver no adapter. |
| 5 | Sugestão de remover o adapter SQLite e o `PERSISTENCE` ("camada extra, o Prisma basta") | **Recusado** | O custo é um `index.ts` e uma linha no container; o benefício é rodar sem binários do Prisma e provar que as interfaces são intercambiáveis. Não é abstração fora das trilhas: é a mesma interface com dois adapters. |
| 6 | A exceção `pathNot` na regra ARQ-6 poderia ser lida como "afrouxar a régua" | **Recusado (com ressalva)** | A exceção cobre apenas o arquivo do próprio wrapper do driver; teste negativo prova que serviços e controllers continuam sendo acusados. Fica documentado para o corretor; se ele preferir a regra literal, a alternativa é mover `src/database.ts` para dentro de `repositories/sqlite/`. |

**Taxa de aceitação:** 3 de 6 = **50%** (faixa saudável 30–60%). Recusas justificadas: #4, #5 e #6.

---

## Gate (saída real do terminal)
Ambiente: chat do Claude, `PERSISTENCE=sqlite` (sem binários do Prisma). `gitleaks` não estava instalado, então a checagem 4 foi pulada.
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
# cancelled 0
# skipped 7
✔ testes verdes
▶ 4/4 Segredos no repositório (gitleaks)
⚠ gitleaks não instalado — checagem pulada (instale: https://github.com/gitleaks/gitleaks)
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```

## Execução com Prisma (minha máquina) — 
```bash
npx prisma generate
npm run db:reset
npx tsc --noEmit
npx depcruise src --config .dependency-cruiser.cjs
npm run test
```
```
Rodado no PowerShell (Windows), executando manualmente as 3 primeiras checagens do gate.sh, porque não tenho bash. A checagem de segredos (gitleaks) não foi executada.

tsc --noEmit: sem erros (sem saída)
✔ no dependency violations found (43 modules, 79 dependencies cruised)
# tests 17
# pass 10
# fail 0
# skipped 7
