# Build do APK e notificações push

Guia para gerar um APK instalável (para recrutadores e testes) com push funcionando. Pré-requisito: a API publicada (ver `docs/deploy.md` no repositório do backend).

O projeto já está vinculado ao EAS (`@zebaptista/lfg-volley-mobile`) e tem dois perfis em [`eas.json`](../eas.json):

| Perfil | Saída | Uso |
|---|---|---|
| `preview` | APK | Instalar direto no Android, link para download no README |
| `production` | AAB | Publicação na Play Store |

---

## 1. Variáveis de ambiente do build

Variáveis `EXPO_PUBLIC_*` são embutidas no bundle no momento do build. Elas ficam no EAS, não no repositório:

```bash
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_API_URL \
  --value "https://<sua-api>.onrender.com/api/v1" --visibility plaintext
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL \
  --value "https://<projeto>.supabase.co" --visibility plaintext
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY \
  --value "<anon key>" --visibility sensitive
```

Repita com `--environment production` quando for publicar na loja.

> A anon key do Supabase é pública por natureza (vai dentro do app). A segurança dos dados vem do backend, que valida o JWT em toda rota, e do RLS no banco.

---

## 2. Push no Android (Firebase Cloud Messaging)

O Expo entrega push no Android via FCM. É necessário um projeto Firebase, que é gratuito:

1. Em [console.firebase.google.com](https://console.firebase.google.com), crie um projeto e adicione um **app Android** com o pacote `com.josebaptista.falta1`.
2. Baixe o `google-services.json`, salve na raiz deste repositório e adicione ao `app.json`:
   ```json
   "android": { "googleServicesFile": "./google-services.json", ... }
   ```
   O arquivo identifica o app no Firebase e não contém segredos de servidor; pode ser commitado.
3. Envie a credencial de servidor para o EAS:
   - Firebase → Configurações do projeto → **Contas de serviço** → **Gerar nova chave privada** (JSON).
   - `npx eas-cli credentials` → Android → `production`/`preview` → **Google Service Account** → **Push Notifications (FCM V1)** → enviar o JSON.
   - **Não** commite esse JSON — ele é um segredo.

> iOS exige conta Apple Developer (US$ 99/ano) para as credenciais de push (APNs). Para o portfólio, o foco é o APK Android.

---

## 3. Gerar o APK

```bash
npx eas-cli build --profile preview --platform android
```

O build roda na nuvem da Expo (o plano gratuito tem uma cota mensal de builds). Ao final, o EAS mostra um link e um QR code para baixar o APK. Esse link pode ir para o README.

Para testar o push de ponta a ponta:

1. Instale o APK, faça login e complete o perfil. O token é registrado em `POST /notifications/token`.
2. Com outro usuário, entre numa partida organizada pelo primeiro até completar o mínimo. O organizador recebe "Partida confirmada!".
3. Toque na notificação. O app deve abrir no detalhe da partida, inclusive se estiver fechado.

---

## Desenvolvimento local

Para o dia a dia, o Expo Go cobre tudo, exceto push remoto (removido do Expo Go no SDK 53):

```bash
cp .env.example .env   # API local ou publicada + credenciais do Supabase
npx expo start
```

No Android físico, `localhost` aponta para o próprio celular. Use o IP da máquina na rede (ex.: `http://192.168.0.10:3000/api/v1`) em `EXPO_PUBLIC_API_URL`.
