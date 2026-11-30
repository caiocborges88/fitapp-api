# FitApp no Android Studio e Galaxy S23

Primeira entrega Android em 30/11/2026. Capacitor 8.6.3, projeto em `android/`, identificador inicial `br.com.fitapp.demo`, nome instalado `FitApp Demo`. O pacote é de demonstração, com conta fictícia e serviços locais `demo-fitapp`. Essa identidade foi escolhida para esta entrega de testes. A identidade e a assinatura para distribuição serão definidas na preparação da versão de uso geral.

## Preparação e execução

Usar Node 24, Java 21 e SDK Android 36. O Android Studio instalado nesta máquina usa seu próprio runtime para a interface e JBR 21 para o Gradle deste projeto. O wrapper do projeto usa Gradle 8.14.3.

Com dependências da raiz e de `functions/` instaladas, executar na raiz do projeto.

```powershell
npm run android:prepare
npm run android:open
```

O primeiro comando executa o build web, copia os recursos para `.tools/android-web` e sincroniza o projeto Android. O segundo abre `android/` no Android Studio. Após alterar a interface, repetir a preparação antes de executar o aplicativo pelo Android Studio.

No Android Studio, conferir o JDK 21 nas configurações de Gradle, aguardar o Sync, selecionar o módulo `app` e o Galaxy S23 e executar Run. Ativar Depuração USB nas Opções do desenvolvedor do telefone, conectar um cabo de dados e aceitar a autorização do computador no S23.

Para a conta fictícia se conectar, manter os emuladores locais ativos em um terminal separado.

```powershell
npx firebase-tools@15.37.0 emulators:start --only auth,firestore,hosting,functions --project demo-fitapp
```

Encaminhar as portas pelo USB após conectar o aparelho. Nesta máquina o ADB está em `%LOCALAPPDATA%/Android/Sdk/platform-tools/adb.exe`.

```powershell
$adbPath = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adbPath devices -l
& $adbPath reverse tcp:5000 tcp:5000
& $adbPath reverse tcp:5001 tcp:5001
& $adbPath reverse tcp:8080 tcp:8080
& $adbPath reverse tcp:9099 tcp:9099
```

Esses comandos pressupõem um único dispositivo conectado. Com mais aparelhos, passar `-s` e o identificador do S23 em cada comando. O aplicativo carrega a interface do APK e conecta aos serviços pelo endereço de loopback. A permissão HTTP da variante debug se limita a `localhost` e `127.0.0.1`.

Tocar em “Entrar na conta de teste”. A conta pertence ao Auth emulado e seus dados de nuvem são descartáveis. O emulador precisa estar disponível para primeiro login e sincronização. A sessão já autenticada e os recursos do APK permitem continuidade local durante a desconexão. O teste confirmou a recuperação após force-stop e a persistência da fila.

## Compilação pelo terminal

Alternativa para diagnóstico do mesmo projeto usado pelo Android Studio.

```powershell
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot'
.\android\gradlew.bat -p android assembleDebug
```

APK em `android/app/build/outputs/apk/debug/app-debug.apk`. A compilação instalada é `versionCode 4`, `1.0.0-demo.4`. Usar Run ou `adb install -r` para atualizar preservando os dados. Manter a assinatura debug local para repetir a atualização. Desinstalar remove o armazenamento da instalação.

## Dados e autenticação

Direção do proprietário após o primeiro ensaio Android, priorizar uma ficha nova para experimentar as regras atuais de distribuição dos exercícios. A conta fictícia `distribuicao-s23@example.invalid` foi preparada em `demo-fitapp`, com histórico vazio e ABC tradicional salvo no dia A. Os três dias dos dois modelos foram conferidos no S23. Evidências em [audit/DISTRIBUICAO-S23-2026-11-30.md](../audit/DISTRIBUICAO-S23-2026-11-30.md).

Para essa avaliação local, a conta fictícia no Auth emulado já atende à identidade exigida por FitStore, pelas regras Firestore e pela fila de sincronização. Os modelos de distribuição usam suas receitas, catálogo, exclusões e equipamentos declarados. Login Google nativo fica para uma etapa posterior de integração com conta real. O próximo ensaio prioriza começar com conta de teste nova, conferir os três dias e experimentar a distribuição no S23.

O aplicativo conserva FitStore, namespaces por conta, formatos existentes e fila offline. Seu armazenamento pertence à WebView do aplicativo instalado. Os dados locais do navegador/PWA e seus rascunhos precisam ser considerados separadamente na futura transição para a conta real. O aplicativo demo usa somente `demo-fitapp`.

O build Android acrescenta o adaptador fictício somente à cópia empacotada. O cliente web conserva o login Google e a configuração existentes. O pacote usa os recursos locais, com registro de service worker desativado nessa cópia. A atualização dos recursos é feita pelo APK.

Login Google nativo, configuração OAuth/Firebase para a identidade Android definitiva, assinatura de distribuição, uso da conta real e transporte entre PWA e aplicativo permanecem pendentes. O fluxo atual valida o funcionamento Android com serviços emulados. Nenhum app Android foi registrado no Firebase de produção nesta entrega.

## Evidências no aparelho

Samsung Galaxy S23 `SM-S911B`, Android 17. `audit/android-s23-validation.json` registra os cenários físicos aprovados. `audit/verify-android-s23.cjs` repete o ciclo em um dispositivo autorizado informado por `FITAPP_ANDROID_DEVICE` e porta CDP 9223 encaminhada para a WebView de depuração.

As atualizações testadas foram do versionCode 1 para 2 e depois 3, com conta, ficha e sessão ativa preservadas. A revisão 3 reserva as barras do sistema no contêiner nativo usando `viewport-fit=contain` na cópia Android. Teclado, Voltar, ida à tela inicial, force-stop, salvamento offline e sincronização foram exercitados no aparelho. O proprietário realizou o bloqueio/desbloqueio e a sessão foi conferida após seu retorno. A desconexão dos serviços foi simulada removendo os túneis USB, complementada por emulação de rede offline na WebView. A troca entre Wi-Fi e rede móvel permanece para uma rodada posterior.

As verificações de regressão tiveram 130 testes aprovados com Firestore emulado, sintaxe/lint aprovados e aparência/design aprovados no Edge. Os resultados de Edge continuam identificados como testes de navegador. Logs brutos, perfis e caminhos locais ficam em `.tools/` ou arquivos ignorados.

## Flavors `demo` e `prod`, Login Google Nativo e Release `.aab` (30/11/2026)

O projeto Android agora separa dois flavors independentes que podem coexistir no mesmo aparelho:
- **`demo`** (`br.com.fitapp.demo` · **FitApp Demo**): usa emuladores `demo-fitapp` via USB (`adb reverse`), `native-demo.js` e `allowMixedContent: true`.
- **`prod`** (`br.com.fitapp` · **FitApp**): usa Firebase de produção (`fitapp-operacional`), HTTPS estrito (`allowMixedContent: false`), API em `https://fitapp-operacional.web.app/api` e Login Google nativo via Android Credential Manager (`@capgo/capacitor-social-login` → `firebase.auth.GoogleAuthProvider.credential`).

### Comandos de preparo e compilação
```powershell
# Ambiente demo (emuladores locais)
npm.cmd run android:prepare:demo
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot'
.\android\gradlew.bat -p android assembleDemoDebug

# Ambiente produção (Play Store / conta real)
$env:FITAPP_GOOGLE_WEB_CLIENT_ID = 'SEU_WEB_CLIENT_ID.apps.googleusercontent.com'
npm.cmd run android:prepare:prod
.\android\gradlew.bat -p android assembleProdDebug
.\android\gradlew.bat -p android bundleProdRelease
```

### Assinatura de release (`android/keystore.properties`, ignorado no Git)
Crie sua keystore fora do repositório e aponte em `android/keystore.properties`:
```properties
storeFile=C:/caminho/seguro/fitapp-upload.jks
storePassword=SENHA_STORE
keyAlias=fitapp-upload
keyPassword=SENHA_KEY
```
Após ativar o **Play App Signing** no Google Play Console, copie os fingerprints **SHA-1** e **SHA-256** da chave de assinatura do Google Play para o app Android `br.com.fitapp` no Firebase Console para liberar o Login Google no aplicativo distribuído pela loja.
