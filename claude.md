# LFG Volley — Mobile (Expo)

## Visão do Produto

App mobile de matchmaking (LFG) para vôlei amador. Conecta jogadores a partidas próximas com avaliação de skill e conduta. Ciclo core: **Encontrar → Entrar → Jogar → Avaliar → Repetir.**

## Stack

| Camada        | Tecnologia                           |
| ------------- | ------------------------------------ |
| Framework     | React Native (Expo)                  |
| Navegação     | Expo Router (file-based routing)     |
| Estado global | Zustand                              |
| HTTP client   | Axios (com interceptors)             |
| Auth          | Supabase Auth (Google/Apple sign-in) |
| Notificações  | Expo Notifications                   |

## API Backend

O backend é um serviço NestJS separado (outro repositório). Todas as chamadas usam o prefixo `/api/v1/`.

**Padrão de resposta da API**:
```typescript
// Sucesso
{
  "data": { ... },         // objeto ou array
  "meta": {                // só em listagens paginadas
    "page": 1,
    "limit": 20,
    "total": 58
  }
}

// Erro
{
  "statusCode": 404,
  "message": "Partida não encontrada",
  "error": "Not Found"
}
```

**Autenticação**: O frontend autentica via Supabase Auth → recebe JWT → envia em todas as requests ao backend via header `Authorization: Bearer <token>`. O interceptor do axios faz isso automaticamente.

## Convenções de Código

- **Idioma do código**: Inglês (variáveis, funções, classes, componentes, props).
- **Comentários e docs**: Português (PT-BR).
- **Nomenclatura**:
  - Componentes: `PascalCase` → `MatchCard`, `PlayerAvatar`
  - Arquivos de componente: `PascalCase` → `MatchCard.tsx`, `PlayerAvatar.tsx`
  - Hooks: `camelCase` com prefixo `use` → `useAuth`, `useMatches`
  - Stores: `camelCase` com sufixo `.store.ts` → `auth.store.ts`, `match.store.ts`
  - Services: `camelCase` com sufixo `.service.ts` → `match.service.ts`, `user.service.ts`
  - Types/interfaces: `PascalCase` com prefixo `I` para interfaces → `IMatch`, `IUser`
  - Enums: `UPPER_SNAKE_CASE` → `MatchStatus.CONFIRMED` (espelhados do backend)
  - Pastas: `kebab-case` → `my-matches/`, `match-card/`
- **Commits**: Conventional Commits em português → `feat: adiciona tela de criar partida`.
- **Testes**: Não obrigatórios na v1 do mobile. Foco em testes no backend.

## Estrutura de Pastas

```
src/
├── app/                   # Expo Router (file-based routing)
│   ├── (auth)/            # Telas de login/onboarding
│   │   └── login.tsx
│   ├── (tabs)/            # Telas principais com bottom tabs
│   │   ├── home/          # Lista de partidas (tela principal)
│   │   │   └── index.tsx
│   │   ├── my-matches/    # Minhas partidas (organizadas + participando)
│   │   │   └── index.tsx
│   │   ├── profile/       # Perfil do jogador
│   │   │   └── index.tsx
│   │   └── _layout.tsx
│   ├── match/             # Telas de detalhe/criação de partida
│   │   ├── create.tsx
│   │   └── [id].tsx
│   └── _layout.tsx
├── components/            # Componentes reutilizáveis
│   ├── ui/                # Botões, inputs, cards genéricos
│   └── match/             # Componentes específicos de partida
├── hooks/                 # Custom hooks
├── services/              # Chamadas à API (axios)
│   └── api.ts             # Instância axios com base URL e interceptor de auth
├── stores/                # Estado global (Zustand)
│   └── auth.store.ts      # Token, user, isAuthenticated
├── types/                 # Tipos TypeScript e interfaces
├── utils/                 # Funções utilitárias
└── constants/             # Cores, config, enums espelhados
    └── api.ts             # BASE_URL e constantes da API
```

## Enums Espelhados do Backend

O mobile espelha os enums do backend em `src/constants/enums.ts`. Manter sincronizado manualmente.

```typescript
// Valores devem ser idênticos aos do backend
export enum MatchStatus {
  OPEN = 'OPEN',
  CONFIRMED = 'CONFIRMED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum Modality {
  V2 = 'V2',   // Display: "2x2"
  V3 = 'V3',   // Display: "3x3"
  V4 = 'V4',   // Display: "4x4"
  V6 = 'V6',   // Display: "6x6"
}

export enum PlayerLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export enum MatchPlayerStatus {
  CONFIRMED = 'CONFIRMED',
  WAITLIST = 'WAITLIST',
  CANCELLED = 'CANCELLED',
  REMOVED = 'REMOVED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
}

export enum SkillVote {
  BELOW = 'BELOW',
  BALANCED = 'BALANCED',
  ABOVE = 'ABOVE',
}

export enum ConductVote {
  UP = 'UP',
  DOWN = 'DOWN',
}

export enum PlayerPosition {
  SETTER = 'setter',
  OPPOSITE = 'opposite',
  OUTSIDE_HITTER = 'outside_hitter',
  MIDDLE_BLOCKER = 'middle_blocker',
  LIBERO = 'libero',
}
```

## Convenções de Estado (Zustand)

- Uma store por domínio: `auth.store.ts`, `match.store.ts`, `user.store.ts`.
- Stores são funções simples com `create()` do Zustand — sem middleware na v1.
- Não usar persist middleware na v1 (token de auth é gerenciado pelo Supabase SDK).
- Actions dentro da store, não em arquivos separados.

## Convenções de Services (Axios)

- Uma instância centralizada em `services/api.ts` com `baseURL` vinda de `constants/api.ts`.
- Interceptor de request que injeta `Authorization: Bearer <token>` automaticamente.
- Interceptor de response que trata erros globais (401 → redireciona pro login, etc.).
- Um arquivo de service por domínio: `match.service.ts`, `user.service.ts`, `rating.service.ts`.
- Services retornam tipado: `Promise<IMatch>`, `Promise<IMatch[]>`, etc.
- Services NÃO gerenciam estado — só fazem chamadas HTTP e retornam dados. Quem gerencia estado é a store ou o componente.

## Roadmap V1 — Etapas

| #  | Etapa                        | Status | Critério de Pronto                                                              |
| -- | ---------------------------- | ------ | ------------------------------------------------------------------------------- |
| 01 | Setup dos repositórios       | 🔲     | Repos backend (NestJS) e mobile (Expo) criados, TypeORM configurado, Supabase conectado |
| 02 | Auth (Supabase)              | 🔲     | Login Google/Apple funcional, guard de auth protegendo rotas, token validado    |
| 03 | Módulo Users                 | 🔲     | CRUD de perfil, endpoint GET /users/me, atualização de posições e nível         |
| 04 | Módulo Matches (CRUD)        | 🔲     | Criar, listar, detalhar, cancelar partida. Filtro por raio (PostGIS)           |
| 05 | Módulo Match Players         | 🔲     | Entrar/sair de partida, waitlist automática, transição de status                |
| 06 | Gestão do Organizador        | 🔲     | Checklist de pagamento, remover jogador, chamar da waitlist                     |
| 07 | Módulo Ratings               | 🔲     | Avaliação pós-partida com janela de 24h, avaliações cegas, cálculo de score    |
| 08 | Cancelamento e No-show       | 🔲     | Regra de prazo, contador de furos, badge "Costuma cancelar"                    |
| 09 | Módulo Notifications         | 🔲     | Push via Expo: falta jogador, partida confirmada, vaga aberta, alerta regional |
| 10 | Módulo Alerts (Me Avise)     | 🔲     | CRUD de alertas por raio, trigger ao criar partida em área coberta             |
| 11 | Telas Mobile (Expo)          | 🔲     | Home, criar partida, detalhe, minhas partidas, perfil, login                   |
| 12 | Integração e Testes E2E      | 🔲     | Fluxo completo funcional: criar → entrar → jogar → avaliar                    |
| 13 | Polish e Deploy              | 🔲     | App publicável, backend no Render, banco no Supabase, push funcionando         |

## Regras para Claude Code

- Sempre leia este arquivo antes de iniciar qualquer tarefa.
- Uma etapa por vez. Não avance para a próxima sem completar o critério de pronto.
- Siga as convenções de nomenclatura definidas acima sem exceção.
- Não instale dependências extras sem justificativa documentada.
- Commits granulares: um commit por feature lógica completada.
- **Git**: Ao iniciar uma etapa, criar branch `feat/etapa-XX-descricao` a partir da main e fazer checkout. Não fazer push, merge ou qualquer outra operação git — o dev faz manualmente.
- **Padrão de branch**: `feat/etapa-01-setup`, `feat/etapa-02-auth`, `feat/etapa-03-users`, etc.

## Proibições Explícitas (Anti-patterns)

O Claude Code NUNCA deve:
- Criar ou modificar arquivos `.env` (apenas `.env.example` se necessário).
- Usar `any` como tipo no TypeScript (exceto em casos extremos documentados com `// eslint-disable`).
- Usar `localStorage` ou `AsyncStorage` diretamente — gerenciar estado via Zustand stores.
- Fazer chamadas HTTP fora dos services — componentes e hooks chamam services, nunca axios diretamente.
- Gerenciar estado dentro de services — services retornam dados, stores gerenciam estado.
- Fazer push, merge, rebase ou qualquer operação git remota.
- Usar `console.log` em código final — remover antes de commitar ou usar `__DEV__` guard.
- Usar inline styles quando existir uma constante de estilo equivalente em `constants/`.
- Criar componentes com mais de 200 linhas — extrair subcomponentes.
