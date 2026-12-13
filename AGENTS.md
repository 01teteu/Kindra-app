# Kindra — orientação para agentes

Frontend React/Vite/TypeScript; API Fastify; Prisma/PostgreSQL. Confirme versões e comandos em `package.json`, `.node-version` e `docker-compose.yml`.

## Navegação seletiva

1. Identifique o domínio da tarefa. Se a localização já for clara e a alteração for trivial, vá direto ao arquivo e aos testes próximos.
2. Se a localização for incerta, abra o [índice CodeMap](docs/agent/CODEMAP.md) e somente o [mapa](docs/agent/maps/) do domínio pertinente.
3. Localize símbolos com busca direcionada, leia as implementações necessárias e siga dependências demonstradas pelo código. O código vigente prevalece sobre os mapas.

Consulte conforme a tarefa: [workflow](docs/agent/WORKFLOW.md), [regras confirmadas](docs/agent/BUSINESS_RULES.md), [padrões de frontend](docs/agent/FRONTEND_STANDARDS.md) e [política de aprovação](docs/agent/APPROVAL_POLICY.md). Não leia todos por rotina.

Para tarefas envolvendo ilustrações do Guardian, consulte [GUARDIAN.md](docs/agent/GUARDIAN.md) e a imagem-mestre aprovada, quando disponível.

## Limites

- Preserve alterações preexistentes e trabalhe dentro do escopo autorizado. Revalide destino e impacto antes de operações no banco; nunca use produção para testes locais.
- Não exponha segredos nem altere `.env` sem instrução. Autenticação, contratos, dependências, schema, migrations, seeds e integrações exigem atenção à autorização da tarefa.
- A autorização já concedida vale para o mesmo escopo; não peça confirmação repetida. Commit, push, merge e deploy exigem autorização explícita.
- Relate alterações, testes pertinentes, falhas e limites reais. Instruções explícitas do usuário prevalecem sobre estes guias.
