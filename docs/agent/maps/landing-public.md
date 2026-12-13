# Landing e navegação pública

## Caminhos e símbolos

- [App.tsx](../../../src/App.tsx): `App`, `BrowserRouter`, rotas `/`, `/register`, `/login`, `/forgot-password`, `/verificar-email`, `/verify-email`, `/onboarding` e `*`; páginas internas aparecem no mesmo roteador.
- [Landing.tsx](../../../src/pages/Landing.tsx): `Landing`, links públicos para cadastro/login e âncoras internas. Usa [Brand](../../../src/components/ui/Brand.tsx) e assets locais; não há cliente HTTP ou endpoint neste fluxo de apresentação.
- [NotFound.tsx](../../../src/pages/NotFound.tsx): retorno para `/` e link para `/home`. [AppLayout.tsx](../../../src/components/layout/AppLayout.tsx): `AppLayout`, `Outlet` e navegação principal de `/home`, `/nutri`, `/workout`, `/settings`.
- [main.tsx](../../../src/main.tsx): montagem React e StrictMode. [server.ts](../../../src/server/server.ts): Vite em middleware no desenvolvimento; estáticos e fallback limitado a rotas SPA conhecidas em produção.

## Fluxo

`/` → `App` → `Landing` → `Link` para `/register` ou `/login` → páginas de autenticação. Não há controller, service, Prisma ou banco na landing. O link para `/home` de `NotFound` é navegação visual; acesso efetivo depende das verificações das páginas/API e da sessão no backend, não desse link.

## Testes e dependências

- [landing-product.browser.ts](../../../src/pages/tests/landing-product.browser.ts) e [auth-composition.browser.ts](../../../src/pages/tests/auth-composition.browser.ts) cobrem composição/navegação pública.
- React Router controla navegação; Fastify/Vite servem os documentos SPA. Para identidade visual, consulte [padrões de frontend](../FRONTEND_STANDARDS.md). A direção criativa final da landing ainda não foi definida nesta documentação.
- Preserve destinos públicos e semântica de links; alterações visuais não devem remover os guards dos fluxos de autenticação.
