# Infraestrutura, Prisma e persistência

## Inicialização e build

- [package.json](../../../package.json): `npm run dev` executa `tsx watch src/server/server.ts`; `npm run lint` é `tsc --noEmit`; `npm run build` compila Vite e empacota o servidor com esbuild; `npm start` usa `server-dist/server.cjs` em produção. Lockfile: [package-lock.json](../../../package-lock.json). A `.node-version` local indica uma versão candidata, mas ainda não era rastreada na referência; confirme sua presença antes de usá-la.
- [server.ts](../../../src/server/server.ts) `startServer` carrega ambiente, configura Fastify/JWT/cookie/rate limit e registra os prefixos `/api/users`, `/api/auth`, `/api/profile`, `/api/workouts`, `/api/nutrition`, `/api/foods`, `/api/meals`. Em desenvolvimento integra Vite em middleware na mesma porta; em produção serve `dist/` e limita o fallback SPA às rotas conhecidas.
- [main.tsx](../../../src/main.tsx) monta React; [App.tsx](../../../src/App.tsx) roteia páginas. [api.ts](../../../src/lib/api.ts) `apiFetch` prefixa `/api` e envia cookies.

## Banco e configuração

- [schema.prisma](../../../prisma/schema.prisma) usa provider `postgresql` e `DATABASE_URL`; [db.ts](../../../src/server/db.ts) cria o `PrismaClient`. [migrations](../../../prisma/migrations/) contém as migrations versionadas. [seed.ts](../../../prisma/seed.ts) é entrypoint da seed geral e chama rotinas distintas; não a execute como parte da navegação/validação documental.
- [docker-compose.yml](../../../docker-compose.yml) configura serviço `db`, imagem padrão `postgres:16`, bind de porta em `127.0.0.1` (variável local com fallback 5433) e volume `postgres_data`. Este arquivo já tinha diff local antes da Task 009; confirme o estado antes de alterar infraestrutura.
- [.gitignore](../../../.gitignore) ignora `.env*` salvo exemplo e preserva `docs/agent/` versionável. Não leia nem registre valores secretos.
- `server.ts` exige configuração de JWT/cookie e valida o provedor de e-mail; [transactional-email.provider.ts](../../../src/server/services/transactional-email.provider.ts) usa `APP_URL` para link, simula fora de produção e usa Brevo em produção; [nutrition.routes.ts](../../../src/server/routes/nutrition.routes.ts) requer `FRONTEND_URL` para validar origem da consolidação. [App.tsx](../../../src/App.tsx) lê `VITE_GOOGLE_CLIENT_ID`. Verifique nomes/presença de variáveis sem copiar valores.

## Testes e limites

- [test-postgresql.ts](../../../src/server/scripts/test-postgresql.ts), [test-production-static-security.ts](../../../src/server/scripts/test-production-static-security.ts), [test-auth-cookies.ts](../../../src/server/scripts/test-auth-cookies.ts) e [postgresql-test-db.ts](../../../src/server/scripts/postgresql-test-db.ts) cobrem infraestrutura, produção e bancos de teste. Leia precondições: alguns scripts criam bancos/esquemas locais.
- Nenhum `render.yaml`, `.nvmrc` ou `.github/workflows/` estava presente nesta referência. Configurações do painel Render, branch ligada ao serviço e automação de deploy não são inferíveis deste repositório.
- Confirme host, porta e nome do banco antes de qualquer comando de Prisma com escrita. Migrations, seeds, resets, operações remotas e publicação dependem da autorização aplicável.
