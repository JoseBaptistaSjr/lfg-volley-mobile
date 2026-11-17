# Falta 1 — Mobile

[![CI](https://github.com/JoseBaptistaSjr/lfg-volley-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/JoseBaptistaSjr/lfg-volley-mobile/actions/workflows/ci.yml)
![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

🇺🇸 [Read in English](README.md)

**Falta 1** é um app mobile que ajuda jogadores de vôlei amador a encontrar partidas perto de casa, completar vagas e se avaliar depois do jogo.

**Encontrar → Entrar → Jogar → Avaliar → Repetir.**

> ⚙️ API: [lfg-volley-backend](https://github.com/JoseBaptistaSjr/lfg-volley-backend)

<p align="center">
  <img src="docs/screenshots/home.jpg" width="160" alt="Home: partidas próximas com filtros de nível e raio" />
  <img src="docs/screenshots/match.jpg" width="160" alt="Detalhe da partida com chave Pix, grupo de WhatsApp e jogadores" />
  <img src="docs/screenshots/create.jpg" width="160" alt="Formulário de criar partida" />
  <img src="docs/screenshots/my-matches.jpg" width="160" alt="Minhas partidas: organizadas e participando" />
  <img src="docs/screenshots/profile.jpg" width="160" alt="Perfil do jogador com estatísticas" />
</p>

<p align="center"><sub>Rodando em modo demo no Android (Expo Go)</sub></p>

---

## Funcionalidades

|                            |                                                                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Partidas perto de você** | Lista das próximas partidas ao redor da sua localização, com filtros de raio e nível, pull-to-refresh e rolagem infinita                                                                               |
| **Entrar ou esperar**      | Entrada com um toque, com confirmação. Se a partida estiver lotada, você entra na lista de espera e é promovido automaticamente quando abrir uma vaga                                                  |
| **Organizar**              | Crie uma partida (de 2x2 a 6x6, mínimo e máximo de jogadores, custo por pessoa, chave Pix, grupo de WhatsApp). Depois, gerencie: checklist de pagamento, remover jogadores, promover da fila, cancelar |
| **Jogo limpo**             | Sair perto do horário conta como furo, e o app avisa _antes_ de você confirmar. Depois da partida há avaliações cegas de skill (relativa ao nível declarado) e de conduta                              |
| **Perfil**                 | Posições e nível definidos no onboarding, mais estatísticas públicas: partidas jogadas, votos de skill e de conduta e o badge "Costuma cancelar"                                                       |
| **Alertas "Me avise"**     | Receba um push quando uma partida for criada dentro de um raio que você escolher                                                                                                                       |
| **Notificações push**      | Partida confirmada, vaga aberta, remoção e cancelamento. Tocar na notificação abre a partida, mesmo com o app fechado                                                                                  |
| **Privacidade**            | A chave Pix e o link do WhatsApp só aparecem para jogadores confirmados                                                                                                                                |

## Destaques de engenharia

- **Estado assíncrono previsível.** O store de partidas tem um indicador separado para cada contexto: carga inicial, pull-to-refresh, paginação, detalhe e ações. Entrar numa partida nunca aciona o spinner da lista, e respostas que chegam atrasadas são descartadas. Trocar filtros rapidamente ou pular entre partidas por notificação nunca mostra dados antigos.
- **Regras de negócio como funções puras.** Quem pode entrar ou sair, o aviso de furo, quem pode avaliar e a validação do formulário de partida (incluindo valores como `15,50`) ficam em `src/utils` e têm testes unitários.
- **Sessão em armazenamento seguro.** A sessão do Supabase fica no keychain/keystore do aparelho por meio de um adapter que divide o valor em pedaços, porque o JSON da sessão passa do limite de 2 KB por valor do SecureStore. Não há AsyncStorage envolvido.
- **Estados de tela explícitos.** Localização negada, localização bloqueada, GPS indisponível, erro de rede e lista vazia têm cada um sua tela, com uma saída (tentar de novo, abrir configurações, criar partida).
- **Um design system.** Todas as cores vêm de uma única paleta, e campos de formulário e estados vazios e de erro são componentes compartilhados.

## Arquitetura

```mermaid
flowchart LR
    Screens["Telas<br/>(Expo Router, app/)"]
    Stores["Stores Zustand<br/>auth · match · my-matches<br/>organizer · rating · alert"]
    Services["Services<br/>(um por domínio)"]
    Axios["Instância Axios<br/>interceptors de JWT e 401"]
    Supabase["SDK Supabase Auth<br/>sessão no SecureStore"]
    API["API NestJS"]

    Screens --> Stores --> Services --> Axios --> API
    Axios -. "access token" .-> Supabase
    Screens -- "login / OTP / senha" --> Supabase
```

- **Telas** renderizam o estado e chamam ações dos stores. Nunca fazem HTTP diretamente.
- **Stores** guardam o estado e os indicadores de carregamento e erro.
- **Services** são wrappers finos e tipados da API REST, sem estado.
- **Guard de navegação** (`useAuthRedirect`): sem sessão → login; logado com perfil incompleto → onboarding; caso contrário → abas.

```mermaid
flowchart LR
    Login --> Home
    Cadastro --> Verificar["Verificar e-mail<br/>(código de 6 dígitos)"] --> Senha["Criar senha"] --> Onboarding["Onboarding<br/>cidade · nível · posições"] --> Home
    Home["Home<br/>partidas próximas"] --> Partida["Detalhe da partida"]
    Home --> Criar["Criar partida"] --> Partida
    Abas["Minhas partidas · Perfil · Alertas"] --> Partida
```

## Stack

Expo SDK 58 · React Native 0.88 (New Architecture) · TypeScript · Expo Router · Zustand · Axios · Supabase Auth · Expo Notifications · Expo Location · Jest (`jest-expo`) + React Native Testing Library · ESLint + Prettier

---

## Como rodar

O app roda localmente sem nenhuma conta. Você só precisa de Node 20, do [backend](https://github.com/JoseBaptistaSjr/lfg-volley-backend) e do Expo Go ou de um emulador.

```bash
# 1. No repositório do backend: API + banco + dados de demonstração
docker compose up --build

# 2. Neste repositório
npm install
cp .env.example .env     # o modo demo já vem ligado
npx expo start
```

A tela de login lista os jogadores de demonstração: escolha um e pronto. Entre com jogadores diferentes para ver os dois lados, como organizador e participante.

Defina `EXPO_PUBLIC_API_URL` no `.env` conforme onde o app roda:

| Onde roda                | `EXPO_PUBLIC_API_URL`                            |
| ------------------------ | ------------------------------------------------ |
| Simulador iOS            | `http://localhost:3000/api/v1` (padrão)          |
| Emulador Android         | `http://10.0.2.2:3000/api/v1`                    |
| Celular físico (Expo Go) | `http://<IP da sua máquina na rede>:3000/api/v1` |

O modo demo fixa sua localização em São Paulo, onde ficam as partidas do seed. Notificações push exigem um build do EAS, porque o push remoto foi removido do Expo Go no SDK 53.

### Com autenticação real

Use `EXPO_PUBLIC_DEMO_MODE=false`, preencha `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` e rode a API sem `AUTH_MODE=demo`.

## Qualidade

```bash
npm run lint           # ESLint (eslint-config-expo)
npm run format:check   # Prettier
npm run typecheck      # tsc --noEmit
npm test               # 65 testes: regras de negócio, stores, armazenamento seguro, componentes
npm run doctor         # dependências alinhadas ao Expo SDK
```

O CI roda tudo isso a cada push e pull request, além de gerar o bundle Android de produção (Metro + Hermes) para pegar quebras de build cedo.

## Gerando o APK

Os builds rodam no EAS. O perfil `preview` gera um APK instalável, e o `production` gera um AAB para a Play Store. O guia completo, com variáveis de ambiente, Firebase Cloud Messaging para push no Android e como testar o push de ponta a ponta, está em [`docs/build-and-push.md`](docs/build-and-push.md).

```bash
npx eas-cli build --profile preview --platform android
```

---

## Estrutura

```
app/                     # Rotas (Expo Router)
├── (auth)/              # login, register, verify, create-password, forgot-password
├── (tabs)/              # home, my-matches, profile
├── match/               # create, [id]
├── alerts/              # alertas "Me avise"
├── profile/edit.tsx
└── onboarding.tsx
src/
├── components/          # ui/ (compartilhados), match/, alert/, providers/ (push)
├── config/              # client Supabase, adapter do SecureStore em pedaços
├── constants/           # paleta, enums espelhados da API, rótulos
├── hooks/               # useAuthRedirect, useCurrentLocation
├── services/            # um service tipado por domínio da API
├── stores/              # stores Zustand
├── types/
└── utils/               # regras de negócio puras e testadas
```

## Workflow assistido por IA, guiado por especificação

O app foi construído com o [Claude Code](https://claude.com/claude-code), a partir de uma especificação escrita e sob direção humana:

- **[`CLAUDE.md`](CLAUDE.md)** é a especificação operacional: convenções, estrutura de pastas, regras de estado e de services, o contrato da API, um roadmap com critério de pronto e travas explícitas (sem `any`, sem HTTP fora dos services, sem componentes com mais de 200 linhas).
- **[`PROMPTS.md`](PROMPTS.md)** guarda os prompts estruturados usados em cada etapa. Todos seguem as mesmas seções: contexto, objetivo, restrições (git, limite de linhas, comportamento por plataforma, o que _não_ remover), resultado esperado e critério de pronto. Cada prompt foi escrito e depois revisado em busca de ambiguidades antes da execução.
- **As decisões são registradas antes**, em [`docs/technical-decisions.md`](docs/technical-decisions.md).
- **Uma etapa por branch e pull request**, revisada e mergeada por um humano.

## Licença

[MIT](LICENSE) © José Baptista
