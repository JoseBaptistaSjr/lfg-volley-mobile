# Falta 1 — Mobile (Expo)

## Visão do Produto

App mobile de matchmaking para vôlei amador. Conecta jogadores a partidas próximas com avaliação de skill e conduta. Ciclo core: **Encontrar → Entrar → Jogar → Avaliar → Repetir.**

## Stack

| Camada        | Tecnologia                           |
| ------------- | ------------------------------------ |
| Framework     | React Native 0.81 (Expo SDK 54)      |
| Navegação     | Expo Router (file-based routing)     |
| Estado global | Zustand                              |
| HTTP client   | Axios (com interceptors)             |
| Auth          | Supabase Auth (e-mail + senha, verificação por código). Sessão no SecureStore. Em dev, modo demo |
| Notificações  | Expo Notifications                   |
| Testes        | Jest (`jest-expo`) + React Native Testing Library v14 |
| Build         | EAS (`eas.json`: `preview` → APK, `production` → AAB) |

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

**Modo demo** (`EXPO_PUBLIC_DEMO_MODE=true`, exige a API com `AUTH_MODE=demo`): o login lista os jogadores do seed (`GET /demo/users`) e o token é o id do jogador, guardado no SecureStore. O Supabase não é usado (`useAuthRedirect` não registra o listener) e a localização fica fixa em `DEMO_COORDS` (São Paulo, onde estão as partidas do seed). Toda lógica de demo passa por `IS_DEMO_MODE` em `src/config/demo.ts` — nunca espalhar checagens de env pelas telas.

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
- **Testes**: Jest com `jest-expo`, arquivo `*.test.ts(x)` ao lado do arquivo testado (componentes em `src/components/__tests__/`). Obrigatórios para regras de negócio em `src/utils` e para lógica de store; telas e componentes quando houver comportamento a garantir. Na RTL v14, `render` e `fireEvent` são assíncronos — sempre `await`. Fábricas de dados ficam em `src/test/factories.ts`.
- **Antes de commitar**: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` e, se mexeu em dependências, `npm run doctor`. O CI roda tudo isso.

## Estrutura de Pastas

```
app/                       # Expo Router (file-based routing), na raiz do repositório
├── (auth)/                # login, register, verify, create-password, forgot-password
├── (tabs)/                # home, my-matches, profile (bottom tabs)
├── match/                 # create.tsx, [id].tsx
├── alerts/                # Alertas "Me avise"
├── profile/edit.tsx
├── onboarding.tsx
└── _layout.tsx
src/
├── components/
│   ├── ui/                # Compartilhados: FormField, ChipSelect, EmptyState, LoadingButton
│   ├── match/             # Componentes de partida
│   ├── alert/
│   ├── auth/              # DemoLogin
│   └── providers/         # Registro de push e tratamento de notificações
├── config/                # Client Supabase, ChunkedSecureStore, demo.ts
├── constants/             # Colors (paleta única), enums espelhados, labels, api.ts
├── hooks/                 # useAuthRedirect, useCurrentLocation
├── services/              # Um service por domínio; api.ts = instância axios
├── stores/                # Uma store Zustand por domínio
├── test/                  # Fábricas para os testes
├── types/
└── utils/                 # Regras de negócio puras e testadas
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
- **Um indicador de carregamento por contexto**, nunca um `isLoading` genérico. Na `match.store`: `isLoadingList`, `isRefreshingList`, `isLoadingMore`, `isLoadingDetail`, `isRefreshingDetail`, `isMutating`. Uma ação não pode acionar o spinner de outra tela.
- **Descartar respostas atrasadas**: toda busca que pode ser disparada de novo antes de terminar (troca de filtro, troca de partida no detalhe) confere se ainda é a requisição mais recente antes de gravar no estado — ver `listRequestId` e `activeDetailId` na `match.store`.
- Regras de negócio (quem pode entrar, sair, avaliar; validação de formulário; `parseMoney`) ficam em `src/utils` como funções puras. Telas e stores chamam essas funções, não reimplementam a regra.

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
| 01 | Setup dos repositórios       | ✅     | Repos backend (NestJS) e mobile (Expo) criados, TypeORM configurado, Supabase conectado |
| 02 | Auth (Supabase)              | ✅     | Login por e-mail e senha com verificação por código, guard de auth protegendo rotas, token validado |
| 03 | Módulo Users                 | ✅     | CRUD de perfil, endpoint GET /users/me, atualização de posições e nível         |
| 04 | Módulo Matches (CRUD)        | ✅     | Criar, listar, detalhar, cancelar partida. Filtro por raio (PostGIS)           |
| 05 | Módulo Match Players         | ✅     | Entrar/sair de partida, waitlist automática, transição de status                |
| 06 | Gestão do Organizador        | ✅     | Checklist de pagamento, remover jogador, chamar da waitlist                     |
| 07 | Módulo Ratings               | ✅     | Avaliação pós-partida com janela de 24h, avaliações cegas, cálculo de score    |
| 08 | Cancelamento e No-show       | ✅     | Regra de prazo, contador de furos, badge "Costuma cancelar"                    |
| 09 | Módulo Notifications         | ✅     | Push via Expo: falta jogador, partida confirmada, vaga aberta, alerta regional |
| 10 | Módulo Alerts (Me Avise)     | ✅     | CRUD de alertas por raio, trigger ao criar partida em área coberta             |
| 11 | Telas Mobile (Expo)          | ✅     | Home, criar partida, detalhe, minhas partidas, perfil, login                   |
| 12 | Integração e Testes E2E      | ✅     | Fluxo completo funcional: criar → entrar → jogar → avaliar                    |
| 13 | Polish e Deploy              | 🟡     | App publicável, backend no Render, banco no Supabase, push funcionando         |

> **Etapa 13**: o polish foi feito em fases (correções, qualidade e testes, READMEs, modo demo local). Falta o deploy: Firebase/FCM e o APK pelo EAS (guia em `docs/build-and-push.md`).

## Rodando localmente

```bash
# No backend: banco + API em modo demo, com seed
docker compose up --build

# Aqui
cp .env.example .env     # modo demo já ligado
npx expo start
```

`EXPO_PUBLIC_API_URL`: `http://localhost:3000/api/v1` no simulador iOS, `http://10.0.2.2:3000/api/v1` no emulador Android, IP da máquina na rede no celular físico. Push remoto não funciona no Expo Go (SDK 53+); exige build do EAS.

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
- Usar `localStorage` ou `AsyncStorage` diretamente — gerenciar estado via Zustand stores. Dado sensível persistido (sessão, token) vai para o SecureStore; valores que podem passar de 2 KB, como a sessão do Supabase, usam o `ChunkedSecureStore`.
- Usar cor literal (`'#fff'`, `'red'`) — toda cor vem de `Colors` em `src/constants/colors.ts`. Única exceção hoje: `shadowColor: '#000'` nas sombras.
- Fazer chamadas HTTP fora dos services — componentes e hooks chamam services, nunca axios diretamente.
- Gerenciar estado dentro de services — services retornam dados, stores gerenciam estado.
- Fazer push, merge, rebase ou qualquer operação git remota.
- Usar `console.log` em código final — remover antes de commitar ou usar `__DEV__` guard.
- Usar inline styles quando existir uma constante de estilo equivalente em `constants/`.
- Criar componentes com mais de 200 linhas — extrair subcomponentes.
