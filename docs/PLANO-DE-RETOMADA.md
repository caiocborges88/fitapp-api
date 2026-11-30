# Plano de retomada do FitApp

Plano iniciado em 26/11/2026 e atualizado em 30/11 após decisão do proprietário, concluir o aplicativo do aluno para uso geral antes de retomar a expansão profissional. As etapas 1 e 3 estão concluídas, e a etapa 2 tem validação de navegador aprovada e conferência física pendente. A `main` está em `d43cb9a`, com árvore idêntica à base validada `a65e383` e versão `45c2998d354451c6`. Detalhes em [RECUPERACAO.md](../RECUPERACAO.md).

## 1. Reproduzir a versão em ambiente local

Concluída em 30/11/2026. Build reproduzido, sintaxe/lint aprovados e 128 testes aprovados com Firestore emulado. Evidências e limites em [audit/RETOMADA-2026-11-30.md](../audit/RETOMADA-2026-11-30.md).

- Criar uma branch de trabalho a partir de `a65e383`, preservando os documentos locais da recuperação e a cópia original do backup.
- Preparar Node 24 e Java 21 conforme o CI desse commit. Instalar as dependências da raiz e de `functions/` com `npm ci` e `npm ci --prefix functions`.
- Executar `npm run build`, `npm run check` e `npm test`. Rodar a suíte completa com Firestore emulado no projeto `demo-fitapp`, conforme o README da branch.

**Concluída quando** o build reproduzir `45c2998d354451c6` e a suíte passar com o emulador. Registrar versões das ferramentas, resultados e eventuais bloqueios em `audit/`.

## 2. Validar o ciclo real de treino

Parte de navegador concluída em 30/11/2026. Ciclo ABC, fechamento completo e reabertura offline, salvamento parcial, fila após outro fechamento e envio sem duplicação ao segundo contexto foram aprovados. Evidências em [audit/RETOMADA-NAVEGADOR-2026-11-30.md](../audit/RETOMADA-NAVEGADOR-2026-11-30.md). Conferência em Android/iPhone físicos segue pendente.

- Com dados fictícios, testar a sequência de abrir uma ficha antiga, iniciar um ABC, registrar séries, fechar e reabrir o app durante a sessão, salvar um treino parcial offline e sincronizar ao reconectar.
- Conferir em dois contextos de navegador o isolamento por conta, a recuperação do rascunho local, a preservação da fila, a resolução de conflitos e o histórico sem duplicação. Confirmar que ajustes durante a sessão preservam a ficha original e os registros anteriores.
- Rodar as regressões de editor, ambientes, prioridades, cobertura, acompanhamento, catálogo, aparência e offline. Repetir o fluxo principal em Android e iPhone físicos com ambiente de teste e registrar separadamente as evidências de navegador, emulador e aparelhos. Se um aparelho estiver indisponível, manter sua verificação como pendência explícita.

**Concluída quando** o treino sobreviver ao fechamento e à perda de conexão, sincronizar sem duplicações e manter fichas e histórico legíveis. Qualquer falha de persistência precisa manter os dados anteriores e informar o erro.

## 3. Alinhar a `main` à versão validada

Concluída em 30/11/2026. PRs #1 e #2 integrados por merge, `main` em `d43cb9a`, árvore idêntica à base validada `a65e383` e CI final aprovado. Evidência em [audit/INTEGRACAO-MAIN-2026-11-30.md](../audit/INTEGRACAO-MAIN-2026-11-30.md). Os itens abaixo registram o procedimento seguido.

- Após validar a base, revisar o CI e a cadeia de PRs. O [PR #1](https://github.com/caiocborges88/fitapp-api/pull/1) tem `main` como destino. O [PR #2](https://github.com/caiocborges88/fitapp-api/pull/2) ainda é rascunho e depende do primeiro.
- Com aprovação para integrar, incorporar o PR #1, confirmar `main` como destino do PR #2, conferir o diff e o CI, e então integrar o catálogo. Preservar o histórico dos commits para facilitar a comparação e a recuperação.
- Conferir se a `main` integrada reproduz o build validado e preserva as configurações versionadas de API e Firestore das entregas. Caso o conteúdo publicado já corresponda ao build, a integração se encerra no GitHub. Uma publicação futura precisa de autorização explícita e verificação própria.

**Concluída quando** a `main` contiver as duas entregas e o CI passar no estado integrado.

## 4. Levantar as pendências do aplicativo de uso geral

- Conferir primeiro acesso, login, escolha de modelo ou cadastro de ficha, edição, ambientes/equipamentos, execução, retomada, histórico, evolução, perfil e instalação/atualização da PWA.
- Cruzar código, documentação e evidências existentes. Para cada pendência, registrar como reproduzir, impacto no uso, prioridade, critério de aceitação e forma de verificar. Resultados históricos precisam conservar suas datas e seus limites.
- Identificar quais tarefas impedem concluir o aplicativo e quais são melhorias futuras. Definir com o proprietário o escopo da versão pronta para uso geral a partir desse levantamento. IA permanece adiada conforme a [decisão vigente](DECISAO-USO-IA.md).

**Concluída quando** houver uma lista priorizada e verificável das pendências e uma proposta explícita de escopo para concluir a versão de uso geral.

## 5. Corrigir as pendências e concluir a gestão de dados

- Resolver os problemas do percurso individual conforme a prioridade da etapa 4, com evidências por entrega.
- Concluir a entrega 3B descrita no [plano de desenvolvimento](../PLANO-DE-DESENVOLVIMENTO.md). Conferir o inventário da conta, exportação integral, exclusão com autenticação recente, bloqueio de gravações conflitantes e importação/restauração com validação e prévia.
- Ensaiar a recuperação em ambiente separado e validar a compatibilidade dos dados antigos, a fila offline e o isolamento entre contas.

**Concluída quando** os critérios das correções prioritárias e da gestão de dados estiverem verificados, incluindo recuperação em homologação.

## 6. Preparar o aplicativo Android e instalar no Galaxy S23

Avaliação da distribuição preparada em 30/11, versão demo.4 instalada, conta fictícia nova, histórico vazio e ABC tradicional salvo em A. Os seis dias dos dois modelos foram conferidos no S23. Equipamentos declarados correspondem a uma academia simulada. Evidências em [audit/DISTRIBUICAO-S23-2026-11-30.md](../audit/DISTRIBUICAO-S23-2026-11-30.md).

Primeira entrega executada em 30/11/2026. Projeto Capacitor aberto no Android Studio e APK `FitApp Demo` instalado no S23 físico, Android 17. Login fictício, treino, retomada após force-stop, bloqueio/desbloqueio, teclado, Voltar, salvamento offline, sincronização e atualização do APK foram conferidos. Detalhes e limites em [ANDROID.md](ANDROID.md) e `audit/android-s23-validation.json`. A fase segue com login Google nativo, identidade/configuração definitiva e transição dos dados da conta real pendentes.

Fase solicitada pelo proprietário em 30/11/2026. O fluxo de desenvolvimento usará Android Studio e o Galaxy S23 conectado por USB em modo de depuração, como nos outros projetos do proprietário.

- Conferir o ambiente Android existente, incluindo Android Studio, SDK, ferramentas de plataforma, Java e conexão USB. Identificar o S23 no ADB, com autorização de depuração aceita no aparelho, e selecioná-lo como destino no Android Studio.
- Avaliar o empacotamento da interface JavaScript atual em projeto Android. Capacitor é a opção já proposta no plano histórico, cuja adequação será conferida nesta fase. Registrar identificador do aplicativo, estrutura do projeto, configuração de build e forma de atualização.
- Preparar login, acesso à API, armazenamento por conta, retomada e funcionamento offline no aplicativo instalado. Verificar o transporte dos dados ao mudar entre navegador/PWA e aplicativo Android, com procedimento explícito de sincronização ou importação quando necessário.
- Prioridade posterior do proprietário, experimentar as regras atuais de distribuição a partir de uma ficha nova, começando os registros desse teste do zero. A recuperação do histórico das fases anteriores deixou de ser prioridade desta entrega.
- A análise da fase local confirmou que a identidade fictícia no Auth emulado permite exercitar armazenamento por conta, regras e sincronização. Login Google nativo e configuração da conta real ficam para uma etapa posterior. Próximo ensaio, conta de teste nova e conferência da distribuição dos três dias no S23.
- Compilar a variante de depuração e instalar pelo Android Studio no S23 conectado. Usar contas fictícias e serviços de demonstração para os ensaios. Registrar diagnóstico pelo Logcat e corrigir falhas de instalação ou execução.
- No S23, testar início e conclusão do treino, teclado, navegação Voltar, tela bloqueada, troca de aplicativo, fechamento do processo, perda de rede, salvamento offline e sincronização. Conferir também atualização do aplicativo instalado preservando seus dados.
- Documentar como abrir, compilar, instalar e atualizar o projeto pelo Android Studio. Preservar identidade e material de assinatura existentes caso sejam encontrados na recuperação. Registrar aparelho, versão do Android, build e evidências em `audit/`.

**Concluída quando** o projeto abrir e compilar no Android Studio, o aplicativo estiver instalado no S23 por USB e o ciclo de treino, retomada, offline, sincronização e atualização passar no aparelho com evidências físicas.

## 7. Conferir em aparelhos reais e realizar piloto individual

- Testar em Android e iPhone físicos a instalação da PWA, login, teclado, navegação Voltar, fonte ampliada, acessibilidade, perda de rede, tela bloqueada, troca de aplicativo e interrupção pelo sistema.
- Incluir no piloto a versão Android instalada no S23 e aproveitar as evidências da etapa 6, repetindo os cenários afetados por mudanças posteriores.
- Observar pessoas realizando o percurso do primeiro acesso ao histórico. Registrar dificuldades, tempo até o primeiro treino registrado, falhas de salvamento/sincronização e recuperação após interrupção.
- Corrigir e repetir os casos com falha. Registrar aparelho, sistema, navegador e versão testada. Incluir a preparação das informações de privacidade e suporte necessárias ao uso geral.

**Concluída quando** o escopo de conclusão acordado na etapa 4 tiver evidências em aparelhos reais e no piloto, com pendências remanescentes explicitadas e avaliadas pelo proprietário.

## 8. Preparar a versão de uso geral

- Consolidar os resultados, conferir a atualização da PWA preservando dados e sessões e preparar release e recuperação compatíveis.
- Preparar o artefato Android e o procedimento de instalação/atualização acordado para uso geral, com assinatura e versão registradas. A fase de instalação local no S23 tem seu critério de conclusão na etapa 6. A distribuição ao público será definida nesta etapa.
- Com solicitação explícita para publicar, enviar os serviços alterados e conferir a versão pública e o offline conforme AGENTS.md.
- Após a conclusão do aplicativo e avaliação do proprietário, retomar o [plano profissional](PLANO-SAAS.md).

**Concluída quando** a versão aprovada estiver entregue e verificada, com instruções de atualização e recuperação registradas.
