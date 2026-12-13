# Onboarding, perfil e catálogos de cuidados

## Caminho principal

`/onboarding` em [App.tsx](../../../src/App.tsx) → [Onboarding.tsx](../../../src/pages/Onboarding.tsx) `Onboarding` → [apiFetch](../../../src/lib/api.ts) `GET /api/auth/me` e `GET /api/profile/options` → [profile.routes.ts](../../../src/server/routes/profile.routes.ts) `profileRoutes`/`requireScope()` → [profile.controller.ts](../../../src/server/controllers/profile.controller.ts) `getOptionsController` → [profile.service.ts](../../../src/server/services/profile.service.ts) `getCatalogOptions` → Prisma `allergy.findMany`/`physicalLimitation.findMany` (`isCustom: false`) → PostgreSQL.

`Onboarding` cria o perfil com `POST /api/profile` → `createProfileController` → `createProfile` → `prisma.profile` e tabelas de vínculo. A controller tenta `calculateAndSaveNutritionGoal` após a criação, sem bloquear o perfil se o cálculo falhar. No modo edição, [profile.ts](../../../src/lib/profile.ts) expõe `getEditableProfile` (`GET /api/profile`) e `updateProfile` (`PUT /api/profile`); `updateProfileController` chama o serviço, que consolida histórico e recalcula a meta na transação existente.

## Arquivos e contratos

- [Onboarding.tsx](../../../src/pages/Onboarding.tsx) contém estados, tratamento de 401/403, catálogo vazio e submissão. [onboardingOptions.ts](../../../src/shared/onboardingOptions.ts) define opções estáticas de nível de atividade/objetivo.
- [profile.routes.ts](../../../src/server/routes/profile.routes.ts) aplica `requireScope()` ao grupo; leitura/edição de perfil exigem explicitamente `session`. [profile.schema.ts](../../../src/server/schemas/profile.schema.ts) valida criação e edição.
- [profile.service.ts](../../../src/server/services/profile.service.ts): `getCatalogOptions`, `createProfile`, `getEditableProfile`, `updateProfile`, `resolveAllergyIds`, `resolveLimitationIds` (privadas). Opções customizadas são restritas ao proprietário; `Nenhuma` de limitações é exclusiva.
- [schema.prisma](../../../prisma/schema.prisma): `Profile`/`profiles`, `Allergy`/`allergies`, `PhysicalLimitation`/`physical_limitations`, `ProfileAllergy`/`profile_allergies`, `ProfilePhysicalLimitation`/`profile_physical_limitations`; `NutritionGoal` recebe efeito do perfil.
- [care-seed.ts](../../../prisma/care-seed.ts) `seedCareCatalogs` usa [allergies.json](../../../prisma/seed-data/allergies.json) e [physical-limitations.json](../../../prisma/seed-data/physical-limitations.json). Migrations criam estrutura; a rotina de seed é separada e requer autorização para execução.

## Testes e invariantes

- [test-care-options.ts](../../../src/server/scripts/test-care-options.ts), [test-profile-care-ownership.ts](../../../src/server/scripts/test-profile-care-ownership.ts), [test-care-browser.ts](../../../src/server/scripts/test-care-browser.ts), [test-no-physical-limitation.ts](../../../src/server/scripts/test-no-physical-limitation.ts). Leia precondições de banco antes de executar.
- Preserve `hasProfile` como decisão de navegação, a propriedade das opções customizadas, o DTO de edição e o cálculo nutricional conectado ao perfil. Um catálogo vazio gera estado vazio na interface; por si só não prova falha HTTP.

## Apresentação narrativa em /onboarding

O modo de criação usa a App Icon V2 e uma barra contínua que deriva as etapas concluídas de `step - 1`. O indicador vai de 0% a 75% enquanto o formulário está na tela. A criação bem-sucedida navega diretamente para `/home`, conforme o fluxo existente. O modo de edição em `/settings/nutrition` mantém a apresentação anterior.

[OnboardingNarrative.tsx](../../../src/components/onboarding/OnboardingNarrative.tsx) escolhe a cena pela etapa existente e controla mídia e diálogo. A fala é HTML e começa a cada entrada na etapa. A pausa vale entre etapas e mostra o texto integral. O vídeo ativo é suspenso fora da área visível ou em página oculta. Movimento reduzido e falha de reprodução usam o PNG, mantendo os campos e as ações disponíveis. Consulte [Guardian](../GUARDIAN.md#onboarding--quatro-cenas-v1) para as fontes e o mapeamento dos assets.

### Invariantes da interface

- Sobre você exige pelo menos dois caracteres no nome e no sobrenome. Seu corpo exige data, sexo biológico, peso e altura maiores que zero. Sua rotina exige objetivo e nível de atividade, com uma seleção por grupo.
- Seus cuidados exige uma resposta por grupo. “Nenhuma” limpa as demais escolhas. “Outras” exige texto com conteúdo após remover espaços nas pontas e tem limite de 50 caracteres no campo. A caixa PCD é independente.
- Voltar preserva os valores. O envio usa valores numéricos para peso e altura, IDs do catálogo e texto customizado aparado. A criação mantém os estados de carregamento, erro, nova tentativa e redirecionamento. A edição mantém seu contrato, o retorno à etapa indicada pelo erro e as ações após salvar.
- Os limites do backend permanecem em [profile.schema.ts](../../../src/server/schemas/profile.schema.ts). A edição também rejeita datas futuras, opções vazias ou duplicadas e propriedades fora do contrato.
