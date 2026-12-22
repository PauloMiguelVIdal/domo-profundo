# ADR-001: Arquitetura Monorepo Modular e Stack de Destino

**Status:** Aprovado  
**Data:** 2026-12-22

## Contexto
A auditoria do repositório revelou forte acoplamento entre componentes React, 4 camadas de estado global descoordenadas, ausência de backend autoritativo e conflito de versões entre `@react-three/fiber@8` (React 18) e Next.js 15+ (React 19).

## Decisão
1. Adotar um **monólito modular em monorepo** com frontend, backend e pacotes compartilhados:
   - `apps/web`: **Vite + React + TypeScript strict** + Tailwind CSS + Zustand (UI state) + TanStack Query + React Flow + Three.js/R3F/Drei.
   - `apps/api`: **Node.js + Express + TypeScript strict + Zod + Prisma + PostgreSQL + OpenAPI/Swagger**.
   - `packages/contracts`: Fonte única de schemas Zod, enums e DTOs inferidos (evitando um pacote `packages/types` redundante).
   - `packages/game-engine`: Regras puras do jogo, catálogos normalizados por ID estável e simulador determinístico com PRNG injetável, sem dependências de React, Express ou Prisma.
2. **Postergar a migração para Next.js** para uma fase posterior, somente após estabilizar `packages/game-engine`, `packages/contracts`, `apps/api` e a tipagem estrita do frontend.

## Consequências
- **Positivas:** Reduz risco técnico imediato, evita quebrar o ecossistema 3D (R3F v8 / React 18) durante a extração das regras de negócio e acelera entregas incrementais testáveis.
- **Trade-offs:** A migração futura para Next.js exigirá encapsular `<MapWorld>` e `<CadeiaProdutiva>` em client boundaries com `ssr: false` e atualizar R3F/Drei caso migre para React 19 — mitigado desde já ao proibir `localStorage` no top-level e desacoplar regras de negócio do React.
