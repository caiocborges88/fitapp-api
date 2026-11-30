# Cobertura do ciclo e troca de exercícios — 30/11/2026

O proprietário definiu que a cobertura deve valer para o conjunto A+B+C, com revisão periódica escolhida pelo usuário e nova ficha apresentada para conferência. O intervalo inicial é 90 dias. A proposta não substitui a ficha salva até o usuário confirmar o novo ciclo.

## Escopo verificável

“Todas as porções” significa, nesta entrega, as **26 ênfases e funções principais revisadas** do catálogo atual, distribuídas entre os três dias. A lista versionada está em `public/js/full-cycle-coverage.js`. Ela distingue a extensão de quadril da flexão de joelho dos posteriores, embora o catálogo atribua o mesmo código de ênfase a ambas. O marcador composto `cadeia-posterior` não é contado como músculo adicional. As cabeças lateral e medial do tríceps permanecem juntas porque o catálogo não as distingue de modo validado.

Esta cobertura é um contrato de movimentos previstos. Não atesta ativação isolada, dose, resultado físico ou adequação individual. O catálogo ainda não dispõe de ênfase principal revisada para trapézio superior/inferior, de modo que o aplicativo não pode prometer cobertura literal de cada músculo do corpo. Exercícios secundários não são contados sem revisão. A evidência sobre seleção de exercícios favorece variação planejada, enquanto excesso de troca aleatória pode prejudicar a adaptação: [revisão sistemática](https://pubmed.ncbi.nlm.nih.gov/35438660/). O [posicionamento do ACSM de 2026](https://pubmed.ncbi.nlm.nih.gov/41843416/) não sustenta uma regra universal de um exercício por porção.

## Receita 4

- A: acrescenta supino declinado ao trabalho de peito. Inclinado, reto, declinado e voador têm funções distintas; francês e pulley seguem principais.
- B: acrescenta extensão lombar, abdominal reverso e prancha frontal. A prancha lateral continua por lado.
- C: a elevação pélvica passa a principal também no ABC tradicional; no sinergista já era principal.
- Blocos, metas, descanso, recursos e alternativas continuam explícitos. Falta de equipamento ou exclusão bloqueia a geração; não há substituição silenciosa na escolha inicial.
- Uma proposta de troca usa alternativas revisadas por posição e recursos atuais. Posições sem alternativa compatível permanecem iguais. Nenhuma carga é convertida ou copiada para o novo exercício. A proposta só é oferecida se todo o ciclo mantiver as 26 ênfases e as validações de execução.

As receitas anteriores, inclusive a versão 3 de 30/11, continuam armazenadas como fichas salvas. Abrir ou executar um plano antigo não acrescenta exercícios. Uma nova proposta parte da receita 4 e mostra o ciclo inteiro antes da confirmação. A gravação gera novo ID, preserva o plano anterior até o sucesso local e mantém histórico e sessões anteriores associados à origem. O formato novo usa plano `schemaVersion:4`, receita `modelVersion:4` e `reviewIntervalDays` de 1 a 3650 dias; ausência desse campo mantém o padrão de 90 dias. Versões desconhecidas são recusadas sem normalização.

## Validação e limites

`tests/full-cycle-coverage.test.mjs` cobre os dois modelos, as 26 funções, lacunas, opcionais, exclusões, versão desconhecida, preservação da origem, propostas e intervalo. `tests/model-rotation-browser.cjs` cobre configuração, prévia e salvamento com Firebase simulado. Os testes de modelos, acompanhamento, execução, editor, ambientes, sincronização, offline, aparência e fluxo móvel devem ser repetidos com prefixo `ciclo-completo-2026-11-30`.

Build local `20c2eb420bd39bc8`. `npm run check` e `npm test` passaram: 133 testes aprovados, dois condicionais pulados sem emulador. A bateria funcional do navegador passou nas dez suítes, e a visual passou em aparência, design e offline. As evidências novas usam `audit/ciclo-completo-2026-11-30-*`; as evidências históricas `audit/catalogo-*` não foram alteradas nesta etapa.

O plano tem mais exercícios e séries do que as versões anteriores, especialmente no dia B. A duração e a tolerância ao volume precisam de avaliação em uso real; 45–60 minutos não são garantidos. A suíte com emuladores e a conferência física no S23 são separadas dos testes locais simulados e ainda não foram realizadas nesta entrega. Esta implementação não autoriza publicação em produção.
