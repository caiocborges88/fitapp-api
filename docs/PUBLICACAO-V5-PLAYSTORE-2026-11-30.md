# Publicação v5 e Preparação Play Store — 30/11/2026

Publicação coordenada realizada em **30/11/2026** no projeto **`fitapp-operacional`** após autorização explícita do proprietário.

## Escopo publicado
- **Versão de conteúdo (`public/version.json`):** `61e33c22fbb672c7` (77 arquivos públicos).
- **Serviços publicados (em ordem coordenada):**
  1. `firestore:indexes` — índice composto `treinos_concluidos (userId ASC, timestamp DESC)` e política TTL em `api_usage.expiresAt`.
  2. `firestore:rules` — inclusão de `full_body` em `main_method` e `level == 'padrao'`, além de bloqueio `deleting: true` durante exclusão de conta.
  3. `functions` (`api`, Node.js 24 Gen2, `us-central1`) — CORS liberado para `https://localhost` (Capacitor Android WebView), nova rota `POST /api/conta/excluir` com verificação de reautenticação recente (`auth_time <= 300s`), IA mantida adiada (`409 / ai-deferred`).
  4. `hosting` (`https://fitapp-operacional.web.app`) — Receita v5 (`abc_tradicional`, `abc_sinergista`, `full_body`), seletor determinístico de tempo (`40m` / `60m` / `full`), ajuste rápido de sessão `~40 min`, suspensão controlada de Casa/Parque, diálogos próprios acessíveis (`dialogs.js`), ponte nativa Android (`native-bridge.js`), restauração validada (`backup-restore.js`), fluxo de exclusão de conta no Perfil e páginas públicas `privacidade.html` e `excluir-conta.html`.

## Aplicativo Android registrado no Firebase
- **App ID:** `1:1068510399423:android:061ba72752d748c4206f0a`
- **Package name:** `br.com.fitapp` (**FitApp**)
- **Certificados cadastrados:** SHA-1 e SHA-256 da chave debug local (pendente adicionar SHA-1/SHA-256 da upload key e do Play App Signing após criação da ficha no Google Play Console).
- **Arquivos locais ignorados pelo Git:** `android/app/src/prod/google-services.json` e `FITAPP_GOOGLE_WEB_CLIENT_ID` em `.env`.

## Verificação pública (sem autenticação e sem gravação de dados reais)
- `node scripts/check-production.cjs`: versão `61e33c22fbb672c7`, **77/77 arquivos conferidos**, `loginVisible: true`, `serviceWorkerReady: true`, `browserErrors: []`.
- Rotas protegidas sem token: `/api/coach` (`401`), `/api/importar-treino-ia` (`401`), `/api/recompensas` (`401`), `/api/conta/excluir` (`401`).
- CORS Capacitor (`OPTIONS /api/conta/excluir` com `Origin: https://localhost`): `Access-Control-Allow-Origin: https://localhost`.
- Páginas públicas Play Store: `/privacidade.html` (`200`) e `/excluir-conta.html` (`200`).
- **Limite explícito:** verificação automatizada em produção não autenticou nem gravou dados reais; testes emulados (`145/145` aprovados) e verificações de navegador não substituem o teste físico em Android/iOS com conta real.

## Recuperação
- Snapshot das regras Firestore anteriores preservado em `audit/regras-antes-v5-2026-11-30.json` (sem tokens/segredos).
- Reversão do Hosting pode ser executada pelo console do Firebase Hosting para a versão anterior (`45c2998d354451c6`); em caso de rollback, preservar `firestore.rules` compatível com dados gravados em `full_body` / `schemaVersion: 5`.
