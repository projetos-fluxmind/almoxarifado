# Sistema de Gestão de Almoxarifado

Sistema de controle de estoque para almoxarifado, com **backend** (NestJS + Prisma + PostgreSQL) e **frontend** (Next.js), seguindo **DDD**, **Arquitetura Hexagonal**, **CQRS** e **eventos de domínio**.

## Como executar

### Backend (API)

1. Crie um banco PostgreSQL e defina a variável de ambiente:
   ```bash
   cd backend
   cp .env.example .env
   # Edite .env e defina DATABASE_URL="postgresql://user:senha@localhost:5432/almoxarifado"
   ```
2. Gere o Prisma Client e aplique as migrações (com PostgreSQL rodando):
   ```bash
   npm run prisma:generate
   npm run prisma:migrate:deploy
   npx prisma db seed
   ```
   Ou, em desenvolvimento: `npm run prisma:migrate` (cria/applica migrações) e depois `npx prisma db seed` para dados iniciais (categoria GERAL, local PRINCIPAL, fornecedor padrão).
3. Inicie a API:
   ```bash
   npm run start:dev
   ```
   A API ficará em `http://localhost:3001`.

### Frontend

1. Configure a URL da API (opcional; padrão `http://localhost:3001`):
   ```bash
   cd frontend
   echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
   ```
2. Instale dependências e inicie:
   ```bash
   npm install
   npm run dev
   ```
   O frontend ficará em `http://localhost:3000`.

## Estrutura do projeto

- **backend/** — API NestJS (domínio, aplicação, portas, adapters Prisma e event bus)
- **frontend/** — Next.js (páginas de produtos, estoque, movimentações, pedidos, locais, fornecedores)
- **docs/** — Documentação de arquitetura (DDD, CQRS, eventos, C4, NFRs, workflows)

## Conteúdo da documentação

| Documento | Conteúdo |
|-----------|----------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Contexto do sistema, pensamento sistêmico (estoques, fluxos, ciclos de retroalimentação), DDD (entidades, VOs, agregados, eventos, bounded contexts), Arquitetura Hexagonal |
| [docs/ARCHITECTURE-CQRS-EVENTS.md](docs/ARCHITECTURE-CQRS-EVENTS.md) | CQRS (comandos e queries, write/read model), arquitetura orientada a eventos, persistência e read models, modelo C4 (Context, Container, Component, exemplo de código) |
| [docs/ARCHITECTURE-SCALABILITY-NFR-WORKFLOWS.md](docs/ARCHITECTURE-SCALABILITY-NFR-WORKFLOWS.md) | Escalabilidade e trade-offs (monólito vs microserviços, event sourcing vs CRUD, CQRS, CAP), requisitos não-funcionais, workflows detalhados, pseudo-código de domínio |
| [docs/DIAGRAMS.md](docs/DIAGRAMS.md) | Diagramas Mermaid: fluxo de eventos, ciclo de vida do estoque, hexagonal, bounded contexts, modelo de dados |

## Stack sugerida

- **Backend:** Node.js (NestJS) ou .NET (ASP.NET Core)
- **Frontend:** Next.js/React (ou outro SPA)
- **Banco:** PostgreSQL
- **Mensageria:** RabbitMQ ou Kafka
- **Cache (opcional):** Redis

## Princípios aplicados

- **Domínio rico** com entidades, value objects e eventos de domínio
- **Ports and Adapters** para manter o núcleo independente de infraestrutura
- **CQRS** para separar escrita (comandos) e leitura (consultas/relatórios)
- **Event-driven** para desacoplamento e extensibilidade (alertas, integrações, auditoria)
- **Consistência eventual** nas projeções de leitura; escrita transacional nos agregados

## Próximos passos

1. Validar requisitos com stakeholders e ajustar bounded contexts se necessário
2. Implementar domínio (entidades, VOs, eventos) e portas em código
3. Implementar adapters (REST, repositórios, publicador de eventos)
4. Configurar broker e workers para atualização de read models
5. Definir políticas de deploy, observabilidade e segurança conforme NFRs
