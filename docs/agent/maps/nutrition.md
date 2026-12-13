# Alimentos, nutrição e catálogos

## Frontend e cliente

- [App.tsx](../../../src/App.tsx) declara `/nutri`, `/nutri/registros` e `/settings/nutrition`; [Nutri.tsx](../../../src/pages/Nutri.tsx), [NutriRecords.tsx](../../../src/pages/NutriRecords.tsx) e [Settings.tsx](../../../src/pages/Settings.tsx) apresentam os fluxos.
- [nutrition.ts](../../../src/lib/nutrition.ts) concentra `getCurrentGoal`, `consolidateNutritionHistory`, `getWaterLogs`, `addWaterLog`, `removeWaterLog`, `getWeightLogs`, `addWeightLog`, `getFoods`, `createCustomFood`, `getMeals`, `addMealEntry`, `removeMealEntry` e `getTimeContext`; todos passam por [apiFetch](../../../src/lib/api.ts). [nutritionTotals.ts](../../../src/lib/nutritionTotals.ts) calcula totais para a interface.
- Componentes principais: [NutritionOverview.tsx](../../../src/components/nutri/NutritionOverview.tsx), [WaterTracker.tsx](../../../src/components/nutri/WaterTracker.tsx), [WeightTracker.tsx](../../../src/components/nutri/WeightTracker.tsx).

## Rotas reais

| Prefixo registrado em `server.ts` | Métodos/caminhos | Implementação |
| --- | --- | --- |
| `/api/nutrition` | `GET /goals/current`, `POST /goals/recalculate`, `POST /history/consolidate`, `GET /history`, `GET/POST /weight`, `GET/POST /water`, `DELETE /water/:id` | [nutrition.routes.ts](../../../src/server/routes/nutrition.routes.ts) executa handlers inline e Prisma; chama [nutrition.service.ts](../../../src/server/services/nutrition.service.ts) `calculateAndSaveNutritionGoal`/`checkAndConsolidateNutriHistory`; a exclusão de água passa por [water.controller.ts](../../../src/server/controllers/water.controller.ts) e [water.service.ts](../../../src/server/services/water.service.ts). |
| `/api/foods` | `GET /`, `POST /` | [food.routes.ts](../../../src/server/routes/food.routes.ts) valida e consulta/cria com Prisma diretamente. |
| `/api/meals` | `GET /`, `POST /entries`, `DELETE /entries/:id` | [meal.routes.ts](../../../src/server/routes/meal.routes.ts) valida e usa Prisma diretamente. |

Exemplo: `Nutri` → `nutrition.ts` `consolidateNutritionHistory` → `apiFetch POST /api/nutrition/history/consolidate` → `nutritionRoutes` handler inline → `checkAndConsolidateNutriHistory` → Prisma `historyUserNutri`/metas/refeições/água → PostgreSQL. Não existe controller separado para esse endpoint.

## Persistência e limites

- [schema.prisma](../../../prisma/schema.prisma): `Food`/`foods`, `Meal`/`meals`, `MealEntry`/`meal_entries`, `NutritionGoal`/`nutrition_goals`, `WaterIntakeLog`/`water_intake_logs`, `WeightLog`/`weight_logs`, `HistoryUserNutri`/`history_user_nutri`; `Profile` alimenta o cálculo de metas.
- As três rotas aplicam `requireScope('session')`. Alimento customizado só é visível ao dono; adicionar entrada de refeição revalida visibilidade. Data e fuso são parte do contrato. `POST /history/consolidate` checa origem/cabeçalho, limite de taxa e contexto; preserve essas verificações.
- [seed.ts](../../../prisma/seed.ts) carrega [taco.json](../../../prisma/seed-data/taco.json) para catálogo de alimentos. Seed não é passo implícito de migration.

## Testes

- [nutri-v2.browser.ts](../../../src/pages/tests/nutri-v2.browser.ts), [home.browser.ts](../../../src/pages/tests/home.browser.ts), [test-consolidation.ts](../../../src/server/scripts/test-consolidation.ts), [test-nutrition-consolidation-security.ts](../../../src/server/scripts/test-nutrition-consolidation-security.ts), [test-water-removal.ts](../../../src/server/scripts/test-water-removal.ts). Scripts backend podem escrever em banco isolado; confira destino e impacto.
