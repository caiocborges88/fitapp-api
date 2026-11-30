# Revisão da distribuição do treino A — 30/11/2026

O proprietário observou que o ABC tradicional oferecia dois exercícios de peito, dois de ombro, um de tríceps e um de core. O pulley de tríceps estava na receita, mas desativado como complemento. O ABC sinergista já tinha francês e pulley como principais, porém também oferecia só dois exercícios de peito. A distribuição nova foi confirmada pelo proprietário para os dois modelos.

## Receita nova

- ABC tradicional A: supino inclinado (3 séries), supino reto com halteres (2), voador (2), desenvolvimento (2), elevação lateral (2), tríceps francês (2), tríceps pulley (2) e abdominal (2). Todos são principais, totalizando 17 séries.
- ABC sinergista A: os dois pares originais são mantidos. Após eles, entram supino reto com halteres (2 séries), voador (2), elevação lateral (2) e abdominal (2). São três posições de peito e duas de tríceps entre os principais.
- O supino reto tem alternativas revisadas com barra e na máquina. Recursos e exclusões continuam validados antes da criação ou troca. Não há substituição silenciosa.

Esta é uma escolha de distribuição de movimentos, não uma garantia de ativação isolada ou de resultado para cada porção muscular. O tríceps tem três cabeças, não duas. Exercícios de extensão envolvem o conjunto, embora a posição do braço possa mudar a ênfase. Os ângulos de supino também mudam a ênfase do peitoral; três exercícios não são uma exigência anatômica universal. Referências: [anatomia do tríceps](https://www.ncbi.nlm.nih.gov/books/NBK536996/), [estudo de inclinação do supino](https://pubmed.ncbi.nlm.nih.gov/33049982/) e [estudo de extensão acima da cabeça](https://pubmed.ncbi.nlm.nih.gov/35819335/).

## Compatibilidade e limite

A receita passa à versão 3. Fichas existentes das versões 1 e 2 permanecem fotografias salvas; abrir, executar ou acompanhar uma delas não acrescenta supino reto nem promove o pulley. A cobertura exige as posições novas apenas na versão 3. Sessões abertas e histórico mantêm seus próprios dados. A mudança aumenta o volume e pode aumentar a duração do dia A; o aplicativo não promete duração ou adequação individual.

## Verificação local

Build `17b263a0389f9da3` e `npm run check` aprovados. `npm test`: 129 aprovados, dois pulados por dependerem do emulador, nenhuma falha. `npm run test:models`, `npm run test:simple-flow` e `npm run test:tracking` aprovados no Edge. A bateria `verify-execution-browser.cjs` passou nas nove suítes funcionais e nas três visuais, incluindo editor, ambientes, prioridades, cobertura, aparência, design e offline. Evidências novas estão em `audit/treino-a-2026-11-30-*`.

O verificador foi corrigido para respeitar `FITAPP_AUDIT_PREFIX`. Antes dessa correção, a bateria sobrescreveu arquivos históricos `audit/catalogo-*`; eles foram restaurados ao estado do Git com autorização expressa do proprietário. A verificação de ambiente também passou a resolver aliases do catálogo em vez de procurar apenas nomes literais.

A suíte com Firebase emulado e a nova avaliação física no S23 ainda não foram executadas nesta revisão. Os testes locais não representam dados reais ou produção. Nenhuma publicação é autorizada por esta revisão.
