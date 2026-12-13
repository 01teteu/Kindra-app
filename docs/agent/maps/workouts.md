# Exercícios físicos e treinos

## Páginas e estados

- [App.tsx](../../../src/App.tsx) declara `/workout`, `/workout/live`, `/workout/exercises`, `/workout/progress`, `/routines/new`, `/routines/:routineId/edit`.
- [Workout.tsx](../../../src/pages/Workout.tsx) usa [weeklyTrainingState.ts](../../../src/components/workout/weeklyTrainingState.ts) `createWeeklyTrainingStore` para listar, gerar, editar e iniciar planos. [RoutineBuilder.tsx](../../../src/pages/RoutineBuilder.tsx) usa [routineBuilderState.ts](../../../src/components/workout/routineBuilderState.ts).
- [WorkoutLive.tsx](../../../src/pages/WorkoutLive.tsx) usa [useLiveWorkout.ts](../../../src/components/workout/live/useLiveWorkout.ts) → [state.ts](../../../src/components/workout/live/state.ts) `createLiveWorkoutStore` → [api.ts](../../../src/components/workout/live/api.ts) `workoutApi` → `apiFetch`. [ExerciseCatalog.tsx](../../../src/pages/ExerciseCatalog.tsx) consulta `/workouts/exercises`; [WorkoutProgress.tsx](../../../src/pages/WorkoutProgress.tsx) mostra progresso.

## API e cadeia

[workout.routes.ts](../../../src/server/routes/workout.routes.ts) registra tudo sob `/api/workouts`, com `requireScope('session')` no grupo.

| Grupo | Métodos/caminhos | Camadas |
| --- | --- | --- |
| Planos semanais | `GET/POST /plans`, `POST /plans/generate`, `GET /plans/active`, `GET/PATCH /plans/:planId`, `POST /plans/:planId/activate`, `PUT/DELETE /plans/:planId/days/:dayOfWeek` | [weekly-training.controller.ts](../../../src/server/controllers/weekly-training.controller.ts) → [weekly-training.service.ts](../../../src/server/services/weekly-training.service.ts) → Prisma `weeklyTrainingPlan`, `weeklyTrainingDay`, `routine`; geração usa [starter-training.ts](../../../src/server/domain/starter-training.ts). |
| Catálogo/rotinas | `GET /exercises`, `GET/POST /routines`, `GET/PATCH/DELETE /routines/:routineId` | [workout.controller.ts](../../../src/server/controllers/workout.controller.ts) → [workout.service.ts](../../../src/server/services/workout.service.ts) → Prisma `exercise`, `routine`, `routineExercise`. |
| Sessão/progresso | `POST /sessions`, `GET /sessions/active`, `GET /sessions/:sessionId`, `POST /sessions/:sessionId/finish` ou `/discard`, operações em `/sessions/:sessionId/exercises/...`, `GET /history`, `GET /progress`, `GET /sessions/:sessionId/previous-performance` e `/personal-records` | `workout.controller.ts` → `workout.service.ts`/ [workout-progress.service.ts](../../../src/server/services/workout-progress.service.ts) → Prisma de sessões, exercícios, séries e segmentos. |

Exemplo: `Workout` → `createWeeklyTrainingStore.generate` → `apiFetch POST /api/workouts/plans/generate` → `workoutRoutes` → `weekly.generatePlan` → `weekly-training.service.generatePlan` → `starter-training` + transação Prisma → PostgreSQL. Para sessão ao vivo, `WorkoutLive` → `workoutApi.mutate` → rota/controller/service de sessão → Prisma.

## Dados, testes e invariantes

- [schema.prisma](../../../prisma/schema.prisma): `Exercise`/`exercises`, `Routine`/`routines`, `RoutineExercise`/`routine_exercises`, `WeeklyTrainingPlan`/`weekly_training_plans`, `WeeklyTrainingDay`/`weekly_training_days`, `WorkoutSession`/`workout_sessions`, `WorkoutExercise`/`workout_exercises`, `WorkoutSet`/`workout_sets`, `DropSetSegment`/`drop_set_segments`. [activity-seed.ts](../../../prisma/activity-seed.ts) e arquivos em [seed-data](../../../prisma/seed-data/) fornecem catálogos de atividade.
- Browser/estado: [workout-v2.browser.ts](../../../src/pages/tests/workout-v2.browser.ts), [live/tests](../../../src/components/workout/live/tests/), [test-weekly-training-state.ts](../../../src/server/scripts/test-weekly-training-state.ts). API/domínio: [test-weekly-training-api.ts](../../../src/server/scripts/test-weekly-training-api.ts), [test-workout-lifecycle-api.ts](../../../src/server/scripts/test-workout-lifecycle-api.ts), [starter-training.test.ts](../../../src/server/domain/starter-training.test.ts).
- Preserve escopo de sessão, propriedade de rotinas/sessões/planos, transações e prevenção de sessões ativas concorrentes. Tests de API podem criar dados; confira destino antes de rodar.
