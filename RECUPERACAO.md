# Recuperação — FitApp

Recuperação inicial em 25/11/2026. Base validada e integrada à main em 30/11/2026.

## Estado atual após integração

Teste da distribuição preparado no S23 em 30/11, com APK `1.0.0-demo.4`, conta fictícia nova `distribuicao-s23@example.invalid`, histórico local/remoto e fila vazios. Os seis dias dos modelos foram conferidos na interface física e o ABC tradicional ficou salvo em A, sem sessão iniciada. Equipamentos de academia foram declarados como cenário simulado de teste. Relatório em [audit/DISTRIBUICAO-S23-2026-11-30.md](audit/DISTRIBUICAO-S23-2026-11-30.md). Próximo resultado, experimentar a distribuição no aparelho e registrar as dificuldades observadas.

Prioridade após o ensaio Android, testar a distribuição atual dos exercícios no S23 com ficha e registros novos. A análise do código confirmou que a conta fictícia em `demo-fitapp` atende aos testes locais, incluindo isolamento e sincronização. Login Google nativo e recuperação de histórico antigo ficam fora da próxima entrega de avaliação da distribuição. Essa atualização substitui a indicação anterior de implementar login Google como próximo passo.

Android iniciado em 30/11, com Capacitor 8.6.3, projeto `android/` e scripts `android:prepare` e `android:open`. `FitApp Demo` (`br.com.fitapp.demo`, versionCode 3) instalado no S23 físico do proprietário com serviços `demo-fitapp`. Cenários físicos e atualização aprovados em `audit/android-s23-validation.json`. Orientações em [docs/ANDROID.md](docs/ANDROID.md). Login Google nativo, identidade definitiva e conta real permanecem pendentes. As mudanças Android estão locais e sem commit. Os emuladores de teste ficaram ativos ao fim da entrega para uso do pacote no aparelho conectado.

Prioridade atualizada pelo proprietário em 30/11, concluir o aplicativo do aluno para uso geral. A próxima entrega é o levantamento das pendências do aplicativo atual conforme `docs/PLANO-DE-RETOMADA.md`. O ciclo profissional fica adiado até a conclusão do aplicativo. Essa decisão substitui as indicações de próximo passo profissional nos checkpoints históricos abaixo.

O planejamento também inclui preparar um projeto Android no Android Studio e instalar por USB no Galaxy S23 do proprietário em modo de depuração, com validação física antes do piloto. Detalhes na etapa 6 do plano de retomada.

PRs #1 e #2 integrados. `main`, `origin/main` e a branch de trabalho `retomada/validacao-local-2026-11-30` estão em `d43cb9a6c72812bd34088551324bfb4c971e5d5a`. A árvore é idêntica a `a65e383`, com versão local `45c2998d354451c6`. CI final aprovado em [Actions 46406189057](https://github.com/caiocborges88/fitapp-api/actions/runs/46406189057). Documentos e evidências da retomada permanecem locais e sem commit. Próximo item, contratos e jornadas do primeiro ciclo profissional. As seções seguintes preservam os checkpoints anteriores. Detalhes em [audit/INTEGRACAO-MAIN-2026-11-30.md](audit/INTEGRACAO-MAIN-2026-11-30.md).

## Retomada de 30/11/2026

Branch atual `retomada/validacao-local-2026-11-30`, baseada em `a65e383`. Primeira etapa concluída, com build `45c2998d354451c6`, sintaxe/lint aprovados e 128 testes aprovados com Firestore emulado. Node 24 portátil e ferramentas auxiliares ficam em `.tools/`, ignorada pelo Git. Detalhes de reprodução, quebras de linha e limites em [audit/RETOMADA-2026-11-30.md](audit/RETOMADA-2026-11-30.md). Os limites de ambiente descritos abaixo registram a recuperação inicial de 25/11. Próxima etapa, validar o ciclo no navegador e offline.

## Como retomar

Atualização de 30/11, etapa de navegador aprovada com dados fictícios. Fechamento completo e reabertura offline preservaram a sessão, o parcial salvo persistiu após outro fechamento e a reconexão confirmou um único registro no segundo contexto. Evidências e limites em [audit/RETOMADA-NAVEGADOR-2026-11-30.md](audit/RETOMADA-NAVEGADOR-2026-11-30.md). Próximo item, revisar CI e preparar a integração das branches. Aparelhos físicos seguem pendentes.

Abra esta pasta como projeto no Codex:

    C:\Users\caiob\Documents\backup programas\projetos\fitapp-api

Leia este arquivo, AGENTS.md (quando existir) e os documentos abaixo. Comece com git status; preserve os registros locais de recuperação. Este checkpoint não autoriza implementar funcionalidades ou publicar serviços: confirme a tarefa atual do proprietário.

## Base recuperada

- Repositório: https://github.com/caiocborges88/fitapp-api
- Branch selecionada: `main`.
- Commit de base: `a8151917909ffa30fee85312dd97f0bd66e72ca2`.
- Data do commit: 2026-10-28T10:34:43-03:00.
- Origem do backup: `C:\Users\caiob\Documents\backup programas\arquivos\fitapp-api\fitapp-api.bundle`.
- SHA-256 do bundle: `fb14c7c38d61df147bddb0247a3dc7c3a5faff257ad889c607c101ed48fa97e7` (conferido).
- `backup` aponta para o bundle local; `origin` aponta para o GitHub original.
- Em 26/11, o GitHub confirmou `main` em `a815191` e as duas branches de trabalho nos mesmos commits do bundle. Antes de uma integração futura, conferir novamente as pontas.
- Branches adicionais disponíveis em `backup/*`; referências de pull requests preservadas em `refs/recovery/pull/*` quando existentes. Nenhum merge foi feito.

## Onde paramos

- A `main` local e a do GitHub param na identidade visual Energia, de 28/10, commit `a815191` e versão de aplicação `609fa6af6364615e`.
- O [PR #1](https://github.com/caiocborges88/fitapp-api/pull/1) está aberto e sem merge. A branch `backup/codex/simplificar-fluxo-treino`, commit `a222cff`, inclui os modelos ABC, o acompanhamento e o fluxo simplificado publicado em 30/10 na versão `8025f00c044b5983`.
- O [PR #2](https://github.com/caiocborges88/fitapp-api/pull/2) está em rascunho e tem o PR #1 como base. `backup/codex/catalogo-execucao-revisados`, commit `a65e383`, contém as duas entregas e está nove commits à frente da `main`. Inclui o catálogo revisado e as convenções de execução, contagem e carga.
- O [arquivo público de versão](https://fitapp-operacional.web.app/version.json) retornou `45c2998d354451c6` em 26/11, valor igual ao `public/version.json` de `a65e383`. O recibo de 01/11 identifica `8b9a7a0` como o commit preparado para a publicação, que abrangeu somente Hosting. O commit `a65e383` acrescenta a documentação e as evidências da publicação. Para ler o recibo sem trocar de branch, use `git show a65e383:docs/PUBLICACAO-CATALOGO-2026-11-01.md`.

## Próximo passo ao retomar

Usar `a65e383` como base para a próxima tarefa, em uma branch de trabalho. Repor dependências e validar salvamento, sincronização e offline com dados fictícios. A conferência em Android/iPhone físicos segue pendente.

## Cuidados específicos

O README da `main` descreve uma versão anterior à versão publicada. A decisão de adiar IA permanece válida. Preserve os formatos e os dados por conta, incluindo a fila offline e a distinção entre fichas, rascunhos e sessões. O recibo de catálogo detalha os limites de compatibilidade com a versão anterior do Hosting.

## Documentação e fontes para ler

- [AGENTS.md](AGENTS.md)
- [README.md](README.md)
- [docs/PUBLICACAO-ENERGIA-2026-10-28.md](docs/PUBLICACAO-ENERGIA-2026-10-28.md)
- [docs/PUBLICACAO-2026-10-28.md](docs/PUBLICACAO-2026-10-28.md)
- [docs/DECISAO-USO-IA.md](docs/DECISAO-USO-IA.md)
- [PLANO-DE-DESENVOLVIMENTO.md](PLANO-DE-DESENVOLVIMENTO.md)

## Comandos existentes — não executados nesta recuperação

Usar após preparar o ambiente e conferir as instruções específicas. A lista de scripts não é recomendação para executar todos; pode conter ações administrativas ou chamadas a serviços. No Windows, npm.cmd pode ser necessário.

- `npm run dev`
- `npm run build`
- `npm run check`
- `npm run test`
- `npm run test:browser`
- `npm run test:gemini`
- `npm run test:offline`
- `npm run test:integration`
- `npm run test:design`
- `npm run test:editor`
- `npm run test:sync`
- `npm run test:catalogue`
- `npm run test:environment`
- `npm run test:environment-proposal`
- `npm run test:biset`
- `npm run test:workout-priorities`
- `npm run test:model-settings`
- `npm run test:coverage`
- `npm run test:circuit-calisthenics`
- `npm run test:ai-deferred`
- `npm run test:mobile-flow`
- `npm run build:icons`
- `npm run test:appearance`

## Ambiente e limites da recuperação

- Fontes e histórico recuperados localmente. git fsck --full aprovado; isso comprova integridade Git, não funcionamento do aplicativo.
- Em 26/11, o SHA-256 do bundle foi reconferido e `git fsck --full` passou novamente. O ZIP de release do catálogo citado no recibo não foi localizado na pasta de trabalho nem na cópia extraída do backup. Os fontes e as evidências versionadas estão no bundle.
- Não foram instaladas dependências nem executados builds, testes da aplicação, migrações ou deploys nesta retomada. Evidências antigas mantêm suas datas e seus limites.
- O Node/Git encontrado nesta sessão pode ser fornecido pelo runtime do Codex; não presumir disponibilidade idêntica no terminal do Windows ou em outra sessão.
- Java/adb e ferramentas Android não foram encontrados no PATH/caminhos padrão e registros consultados. Instalações portáteis em outros locais não foram descartadas.
- Bancos remotos, contas, dados pessoais, segredos, arquivos ignorados, chaves e artefatos externos não são recuperados automaticamente pelo Git. Localizar cópias existentes antes de substituir configurações ou assinaturas.
- Documentos de recuperação e diretrizes acrescentados nesta sessão são alterações locais ainda não commitadas nem enviadas ao GitHub; preserve-os.
- Os backups originais não foram modificados.

## Referências Git recuperadas

```text
refs/heads/main a8151917909ffa30fee85312dd97f0bd66e72ca2
refs/recovery/pull/1/head a222cffbedf2138c391234dc2be1180a11083034
refs/recovery/pull/1/merge e3ee59a1463da32dd2172782248767473549fa18
refs/recovery/pull/2/head a65e383b883af372085b00519f2bdd1ca289e160
refs/recovery/pull/2/merge 174770fbaffc13c3b6bc783873baa628a55b2be2
refs/remotes/backup/HEAD a8151917909ffa30fee85312dd97f0bd66e72ca2
refs/remotes/backup/codex/catalogo-execucao-revisados a65e383b883af372085b00519f2bdd1ca289e160
refs/remotes/backup/codex/simplificar-fluxo-treino a222cffbedf2138c391234dc2be1180a11083034
refs/remotes/backup/main a8151917909ffa30fee85312dd97f0bd66e72ca2
refs/tags/fitapp-2026-10-22-treinos 2973db34ab47a10fab9f99ed98690df840b6f43f
refs/tags/fitapp-2026-10-28-antes-energia c759513d0de77c1b3ab20c258d3ae7009df70c59
refs/tags/fitapp-2026-10-28-energia 132b88a43cd112775e3ab794ecf478503c5e9899
refs/tags/v1.0.0 481948a7c45c6ab569ea3cb2d6c2d7b5835a0cfd
```

## Mensagem para uma nova sessão

> Leia RECUPERACAO.md e AGENTS.md, confira a branch e o estado local e explique o ponto de retomada. Minha tarefa agora é: [descrever o ajuste ou implementação desejada]. Preserve dados, assinatura e alterações locais; não publique sem uma solicitação aplicável.

