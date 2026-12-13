# CodeMap — Kindra

**Referência:** commit `7a62022c068e55391320cef61af973bdc80e0983` na branch `chore/security-dependency-upgrade`, inspecionado em 2026-11-07. O working tree já continha alterações em `docker-compose.yml`, `package.json`, `package-lock.json`, `src/pages/VerifyEmailConfirm.tsx` e `.node-version`; os mapas consideram o conteúdo local desse estado. Confirme `git status` e os símbolos antes de usar: o código atual é a fonte de verdade. Os mapas são índices de navegação, não contratos independentes. A organização por símbolos e relações foi inspirada conceitualmente no [Repository Map do Aider](https://aider.chat/docs/repomap.html); este índice é mantido manualmente.

## Entrada seletiva

Se o arquivo já estiver claro, vá direto a ele. Caso contrário, escolha **um** domínio:

| Domínio | Mapa | Comece por |
| --- | --- | --- |
| Landing e navegação pública | [landing-public.md](maps/landing-public.md) | `App`, `Landing` |
| Cadastro, login, e-mail e sessão | [auth.md](maps/auth.md) | `Register`, `authRoutes`, `requireScope` |
| Onboarding, perfil e cuidados | [onboarding-profile.md](maps/onboarding-profile.md) | `Onboarding`, `profileRoutes` |
| Alimentos, nutrição e catálogos | [nutrition.md](maps/nutrition.md) | `Nutri`, `nutritionRoutes` |
| Exercícios e treinos | [workouts.md](maps/workouts.md) | `Workout`, `workoutRoutes` |
| Infraestrutura, Prisma e persistência | [infra-persistence.md](maps/infra-persistence.md) | `startServer`, `schema.prisma` |

## Costuras compartilhadas

- [App.tsx](../../src/App.tsx) declara as rotas React; [apiFetch](../../src/lib/api.ts) prefixa `/api`, envia cookies e converte respostas. O servidor registra os prefixos em [server.ts](../../src/server/server.ts).
- [requireScope](../../src/server/middlewares/auth.ts) protege rotas de sessão e consulta revogação/versão. [db.ts](../../src/server/db.ts) cria o `PrismaClient`; os modelos/tabelas estão em [schema.prisma](../../prisma/schema.prisma).
- Fluxos podem saltar uma camada: `nutrition.routes.ts`, `food.routes.ts` e `meal.routes.ts` fazem validação/Prisma diretamente; a landing não chama API. Não force uma cadeia uniforme.
- Testes sob `src/server/scripts/` podem criar dados ou bancos isolados; leia suas precondições antes de executar. Este mapa não autoriza migrations, seeds ou acesso remoto.

## Manutenção manual

Ao alterar um fluxo, atualize apenas o mapa afetado e, se a costura mudar, este índice. Execute `node scripts/check-agent-docs.mjs` para checar links locais e caminhos de arquivos; depois confirme símbolos e semântica no código. O verificador não regenera mapas nem prova a correção das relações descritas.
