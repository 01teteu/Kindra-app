# Cadastro, login, verificação de e-mail e sessão

## Páginas e entrada HTTP

- [App.tsx](../../../src/App.tsx) declara `/register`, `/login`, `/forgot-password`, `/verificar-email`, `/verify-email`; [Register.tsx](../../../src/pages/Register.tsx) usa `apiFetch('/users/register')` e navega para `/verify-email`.
- [VerifyEmailConfirm.tsx](../../../src/pages/VerifyEmailConfirm.tsx) extrai o fragmento do link, guarda `pendingToken`/`pendingEmail` em `sessionStorage` e navega para `/verify-email`. O `useRef` por `location.key` evita repetir o efeito em StrictMode. O parsing local do JWT não verifica assinatura.
- [VerifyEmailPrompt.tsx](../../../src/pages/VerifyEmailPrompt.tsx) envia código/senha ao endpoint de confirmação e usa o contexto temporário; também solicita reenvio/troca de endereço. [Login.tsx](../../../src/pages/Login.tsx) e [ForgotPassword.tsx](../../../src/pages/ForgotPassword.tsx) chamam os endpoints próprios.
- [apiFetch](../../../src/lib/api.ts) chama `/api...` com cookies; o helper [auth.ts](../../../src/lib/auth.ts) manipula `localStorage`, mas os fluxos citados usam `apiFetch`/cookie. Não presuma que esse helper seja o guard principal.

## Cadeias confirmadas

| Ação | Cadeia |
| --- | --- |
| Cadastro | `Register` → `apiFetch POST /api/users/register` → [user.routes.ts](../../../src/server/routes/user.routes.ts) `userRoutes` → [user.controller.ts](../../../src/server/controllers/user.controller.ts) `registerController` → [user.service.ts](../../../src/server/services/user.service.ts) `createUser` → [email.service.ts](../../../src/server/services/email.service.ts) `sendVerificationEmail`/`createVerificationChallenge` → `prisma.user`/`emailVerificationToken` → PostgreSQL. |
| Confirmação | `VerifyEmailPrompt` → `POST /api/auth/verify-email/confirm` → [auth.routes.ts](../../../src/server/routes/auth.routes.ts) `authRoutes`, `requireScope('pending_verification')` → [auth.controller.ts](../../../src/server/controllers/auth.controller.ts) `confirmVerificationController` → [auth.service.ts](../../../src/server/services/auth.service.ts) `verifyEmailToken` → transação Prisma em usuário/desafio → PostgreSQL. |
| Login | `Login` → `POST /api/auth/login` → `loginController` → `login` → `prisma.user`/perfil → cookie JWT de sessão. |

Outras rotas em `authRoutes`: `POST /google`, `/logout`, `/verify-email/send`, `/verify-email/change`, `/forgot-password`, `/verify-reset-code`, `/reset-password`; `GET /me`. `meController` consulta usuário/perfil diretamente; `logoutController` grava revogação de token. A recuperação passa por `auth.service.ts`, `password_reset_tokens` e [email.service.ts](../../../src/server/services/email.service.ts).

## Proteções, e-mail e dados

- [auth.ts middleware](../../../src/server/middlewares/auth.ts): `requireScope` verifica JWT e impede que escopos temporários entrem em rotas de sessão; `validateActiveSession` verifica versão e revogação. [auth.schema.ts](../../../src/server/schemas/auth.schema.ts) e [user.schema.ts](../../../src/server/schemas/user.schema.ts) validam payloads.
- [transactional-email.provider.ts](../../../src/server/services/transactional-email.provider.ts) seleciona mock fora de produção e Brevo em produção. `EMAIL_MOCK_DEBUG=1` só habilita detalhes do mock no log local, não valida assinatura. `APP_URL`/`FRONTEND_URL` participam da origem do link. Não exponha códigos/tokens.
- Modelos em [schema.prisma](../../../prisma/schema.prisma): `User` → `users`, `EmailVerificationToken` → `email_verification_tokens`, `PasswordResetToken` → `password_reset_tokens`, `RevokedSessionToken` → `revoked_session_tokens`; `Profile` informa `hasProfile`.

## Testes e invariantes

- Browser: [email-flows.browser.ts](../../../src/pages/tests/email-flows.browser.ts), [auth-composition.browser.ts](../../../src/pages/tests/auth-composition.browser.ts). Backend: [test-registration-security.ts](../../../src/server/scripts/test-registration-security.ts), [test-email-verification-security.ts](../../../src/server/scripts/test-email-verification-security.ts), [test-auth-cookies.ts](../../../src/server/scripts/test-auth-cookies.ts), [test-session-revocation.ts](../../../src/server/scripts/test-session-revocation.ts), [test-transactional-email.ts](../../../src/server/scripts/test-transactional-email.ts).
- Preserve não enumeração no cadastro, limites de tentativa/expiração, escopos, assinatura JWT, propriedade da conta e revogação de sessão. Testes backend podem escrever em banco de teste; confira destino antes de executá-los.
