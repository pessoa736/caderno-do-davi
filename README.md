# Estudos ECT

Site de estudos de nível superior para o semestre 2026.2 da ECT/UFRN. Começa por **Química Geral** e **Estática**.

Prioridades, nessa ordem: **metodologia > velocidade > aparência**. Veja [docs/METODOLOGIA.md](docs/METODOLOGIA.md) e [ROADMAP.md](ROADMAP.md).

## O que tem

Cada tópico segue a mesma trilha didática:

1. **Preveja** — pergunta-gatilho antes da teoria (efeito de pré-teste).
2. **Mapa mental** interativo (SVG, colapsável, rola no celular).
3. **Teoria curta** em blocos.
4. **Exemplos resolvidos** revelados passo a passo + erros comuns.
5. **Simulação** com tarefa prever–observar–explicar.
6. **Aplicações e curiosidades**.
7. **Quiz** com feedback explicativo → alimenta a **revisão espaçada** (Leitner, localStorage).
8. **Problemas de programação** (JavaScript) no playground, com testes ocultos corrigidos pela API.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · shadcn/ui. Sem banco, sem login: progresso fica no `localStorage`.

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000 (escuta em 0.0.0.0 — dá pra abrir de outro aparelho na rede)
npm run build && npm start
npm test           # valida conteúdo: ids, gabaritos, solution == reference em todos os testes
npm run typecheck
```

No Termux/Android os scripts chamam `node node_modules/...` direto (o shebang `/usr/bin/env` não existe) e usam `--webpack` (Turbopack não tem binário para android-arm64). TypeScript fica fixado em 5.x porque o 7.x é nativo e não tem build Android.

## API do playground

| Método | Rota | Resposta |
|---|---|---|
| GET | `/api/problems?subject=&topic=` | lista resumida |
| GET | `/api/problems/:id` | enunciado, starter, exemplos (com esperado), **entradas** dos testes ocultos |
| POST | `/api/problems/:id/submit` | body `{ "results": [ {"value": ...} \| {"error": "..."} ] }` (um por teste oculto) → `{ passed, total, cases, solution? }` |

O código do aluno **nunca roda no servidor**: executa num Web Worker no navegador (timeout de 3 s). O servidor só recebe as saídas, recalcula o esperado com o gabarito (`reference`) e compara com tolerância relativa. A solução de referência só é devolvida quando todos os testes passam.

```bash
curl localhost:3000/api/problems?subject=estatica
curl localhost:3000/api/problems/<id>
```

## Estrutura

```
src/content/types.ts          esquema de conteúdo (leia antes de escrever conteúdo)
src/content/<materia>/*.ts    um arquivo por tópico
src/content/problems/*.ts     problemas (server-only: contêm gabarito)
src/components/sims/*.tsx     simulações (cada uma é um chunk carregado sob demanda)
src/components/topic/*        hook, mapa mental, exemplo resolvido, quiz
src/lib/progress.ts           repetição espaçada / progresso
src/lib/runner.ts             execução isolada do código do aluno
scripts/check-content.ts      validador do conteúdo (npm test)
```

## Adicionar um tópico

1. Crie `src/content/<materia>/<slug>.ts` exportando `topic: Topic`.
2. Registre no `index.ts` da matéria.
3. Adicione problemas em `src/content/problems/<materia>.ts` e liste os ids em `topic.problemIds`.
4. (Opcional) nova simulação: componente em `src/components/sims/`, id em `SimulationId` e no `slot.tsx`.
5. `npm test && npm run typecheck && npm run build`.
