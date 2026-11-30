# Revisão da Montagem de Treinos — Receita v5

Implementada em 30/11/2026 como parte da preparação do FitApp para uso geral e publicação Android na Google Play Store.

## Principais mudanças

1. **Seletor determinístico de tempo disponível por camadas (`durationTier: '40m' | '60m' | 'full'`):**
   - Cada bloco possui `tier: 1 | 2 | 3`. O sistema nunca reduz tempo cortando descanso artificialmente em compostos pesados; blocos acima da camada selecionada permanecem disponíveis como **complementos opcionais desativados**.
   - **Enxuto (`40m`):** apenas `tier 1` como principais (~35–45 min).
   - **Padrão (`60m`):** `tier 1 + 2` como principais (~45–58 min).
   - **Completo (`full`):** `tier 1 + 2 + 3` ativos como principais (~60–75 min, fechando as 26 ênfases revisadas sem opcionais).
   - **Estimativa transparente (`estimateRoutineMinutes`):** calculada a partir das séries, execuções e descansos configurados, declarada explicitamente como estimativa operacional (não duração garantida).
   - **Ajuste rápido na sessão ("Ajustar só hoje para ~40 min"):** reduz temporariamente blocos `tier > 1` apenas na sessão atual, preservando a ficha salva e séries já registradas.

2. **Correções biomecânicas e equilíbrio nos ABCs:**
   - **`ABC sinergista` Dia A:** *Supino Reto* passa a abrir o treino com tríceps descansado, antes dos pares `incline + overhead` e `press + triceps`.
   - **`ABC tradicional` Dia C:** *Elevação Pélvica* (`hip`) sobe para a posição 3, antes dos isolados e panturrilhas.
   - **Dia B:** adiciona variação de remada (`rowAlt`) na camada 2 para equilibrar volume de costas com peito e move *Extensão Lombar no Solo* + *Abdominal Infra* + *Prancha Frontal* para a camada 3 (opcionais nos perfis `40m`/`60m`).
   - **Alinhamento do catálogo:** `full-cycle-coverage.js` lê `classification.emphasis` + `classification.functionFocus`; `lumbar` usa `Extensão Lombar no Solo` (já que *Banco Romano* foi revisado para `gluteo-maximo`/`isquiotibiais`).

3. **Novo modelo determinístico `Full Body` (`full_body` · A/B/C alternado):**
   - Voltado a praticantes de 2–3×/semana, estimulando o corpo inteiro em cada sessão com alternância de ângulos em `A → B → C` e cobertura completa das 26 ênfases no ciclo.
   - Regras Firestore atualizadas (`firestore.rules`) para aceitar `full_body` em `main_method` e `level: 'padrao'`.

4. **Papéis expandidos (`roles`) e suspensão controlada de Casa/Parque:**
   - Alternativas ampliadas aproveitando os 122 movimentos revisados em `dados.js` (agachamentos livres/Hack/Smith/Goblet/Búlgaro, remadas no cabo/halter/barra, puxadas/barras fixas, crossover polia alta, face pull, roscas inversas, panturrilha no Leg Press).
   - Seleção de ambientes `Casa` e `Parque/praia` suspensa temporariamente na interface v1.0 enquanto modelos dedicados são definidos; fichas e sessões antigas continuam legíveis sem alteração.

## Compatibilidade
- Novos ciclos usam `schemaVersion: 5` e `modelVersion: 5` com `durationTier`.
- Planos anteriores (`schemaVersion` 1–4, `modelVersion` 1–4) continuam lidos e executados exatamente como fotografias salvas, sem reconstrução automática.
