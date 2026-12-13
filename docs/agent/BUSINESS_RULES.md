# Regras de negócio confirmadas no código

Este resumo aponta invariantes observadas no código. Revalide a implementação antes de modificar o fluxo; não infira novas regras de produto ou saúde.

## Cadastro, e-mail e sessão

- O cadastro inicia a verificação por e-mail. A confirmação combina JWT temporário com escopo `pending_verification`, desafio/código e senha; o backend valida o escopo, o desafio vigente e a senha antes de criar uma sessão. Ver [mapa de autenticação](maps/auth.md).
- `/verificar-email` recebe o fragmento do link e leva a `/verify-email`; o contexto temporário fica em `sessionStorage`. O parsing do fragmento no navegador não substitui a validação do JWT no servidor.
- Rotas de sessão consultam revogação e versão da sessão. Tokens temporários não concedem acesso a essas rotas.
- Em desenvolvimento, o provedor de e-mail é simulado; `EMAIL_MOCK_DEBUG=1` apenas habilita detalhes do mock no log local. Em produção, o provedor usa Brevo. Não registre códigos ou tokens em documentação, relatórios ou testes.

## Onboarding e perfil

- O onboarding consulta `/api/auth/me`; se já existe perfil, navega para `/home`; caso contrário, carrega `/api/profile/options`. O endpoint exige autenticação e retorna as opções oficiais (`isCustom: false`). Ver [mapa de perfil](maps/onboarding-profile.md).
- Os catálogos oficiais vêm de `prisma/seed-data/allergies.json` e `prisma/seed-data/physical-limitations.json`; as migrations estruturais não os populam. Opções personalizadas pertencem ao usuário; a opção oficial `Nenhuma` de limitações não pode ser combinada com outras.
- A criação do perfil tenta calcular a meta nutricional após a persistência, sem bloquear o cadastro em caso de falha. A atualização do perfil consolida o histórico e recalcula a meta no fluxo transacional existente.

## Nutrição e treinos

- Catálogos de alimentos globais e registros do usuário coexistem; refeições só aceitam alimentos visíveis para a sessão. O contexto de data/fuso participa das consultas e mutações. Ver [mapa de nutrição](maps/nutrition.md).
- Planos, rotinas, sessões e progresso de treino são consultados por usuário autenticado. O serviço de treino limita acesso a recursos do proprietário. Ver [mapa de treino](maps/workouts.md).

Preserve endpoints, payloads, respostas, guards, estados de autenticação e persistência ao trabalhar em interfaces. Mudança funcional depende do escopo autorizado.
