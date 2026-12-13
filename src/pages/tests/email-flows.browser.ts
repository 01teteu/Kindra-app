import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from 'vite';

const binary = process.env.EXERCISE_TEST_CHROMIUM ?? path.join(os.homedir(), '.cache/ms-playwright/chromium-1243/chrome-linux64/chrome');
const profile = mkdtempSync(path.join(os.tmpdir(), 'kindra-email-ui-'));
let browser: ChildProcess | undefined;
let socket: WebSocket | undefined;
let releaseRequest: (() => void) | undefined;
let registerRequests = 0;
let verificationResends = 0;
let forgotRequests = 0;
const toastFixture = 'virtual:kindra-toast-fixture';
const vite = await createServer({ cacheDir: path.join(profile, 'vite-cache'), plugins: [{
  name: 'email-flow-fixtures',
  resolveId(id) {
    return id === toastFixture ? `\0${id}` : undefined;
  },
  load(id) {
    if (id !== `\0${toastFixture}`) return;
    return `
      import { createElement, useEffect } from 'react';
      import { createRoot } from 'react-dom/client';
      import { ToastProvider, useToast } from '/src/components/ui/ToastProvider.tsx';
      function Controls() {
        const toast = useToast();
        useEffect(() => {
          window.toastFixture = toast;
          return () => { delete window.toastFixture; };
        }, [toast]);
        return null;
      }
      createRoot(document.getElementById('root')).render(
        createElement(ToastProvider, null, createElement(Controls)),
      );
    `;
  },
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/__toast-fixture') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(`<!doctype html><meta charset="utf-8"><div id="root"></div><script type="module" src="/@id/${toastFixture}"></script>`);
        return;
      }
      if (!req.url?.startsWith('/api/')) return next();
      res.setHeader('Content-Type', 'application/json');
      if (req.url === '/api/auth/me') {
        res.statusCode = 401;
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }
      if (req.url === '/api/users/register') {
        registerRequests++;
        void new Promise<void>(resolve => { releaseRequest = resolve; }).then(() => {
          res.statusCode = 202;
          res.end(JSON.stringify({ message: 'Se este endereço puder ser cadastrado, enviaremos instruções para continuar.' }));
        });
        return;
      }
      if (req.url === '/api/auth/forgot-password') {
        forgotRequests++;
        res.end(JSON.stringify({ message: 'Se houver uma conta elegível, enviaremos instruções.' }));
        return;
      }
      if (req.url === '/api/auth/verify-email/send') {
        verificationResends++;
        res.end(JSON.stringify({ message: 'Se este endereço puder ser verificado, enviaremos instruções.' }));
        return;
      }
      res.end('{}');
    });
  },
}], server: { host: '127.0.0.1', port: 0, hmr: false }, appType: 'spa' });

try {
  await vite.listen();
  assert.equal((await fetch(vite.resolvedUrls!.local[0])).status, 200, 'Vite responde em loopback');
  assert.ok(existsSync(binary), `Chromium ausente: ${binary}`);
  browser = spawn(binary, ['--headless=new', '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  browser.stderr!.on('data', chunk => { stderr += chunk; });
  for (let i = 0; i < 100 && !stderr.includes('DevTools listening on'); i++) {
    if (browser.exitCode !== null) throw new Error(stderr.slice(-500));
    await delay(100);
  }
  const endpoint = stderr.match(/DevTools listening on (ws:\/\/\S+)/)?.[1];
  assert.ok(endpoint);
  socket = new WebSocket(endpoint);
  await once(socket, 'open');
  let nextId = 0;
  let sessionId: string | undefined;
  const pending = new Map<number, (value: any) => void>();
  const runtimeErrors: string[] = [];
  socket.addEventListener('message', event => {
    const message = JSON.parse(String(event.data));
    if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
    const handler = pending.get(message.id);
    if (handler) { pending.delete(message.id); handler(message); }
  });
  function send(method: string, params: object = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      const id = ++nextId;
      const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout ${method} ${JSON.stringify(params)}`)); }, 15000);
      pending.set(id, message => { clearTimeout(timeout); message.error ? reject(new Error(`${method}: ${message.error.message}`)) : resolve(message.result); });
      socket!.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
  async function evaluate<T = unknown>(expression: string): Promise<T> {
    let response;
    try { response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); }
    catch (error) { throw new Error(`${String(error)} while evaluating ${expression.slice(0, 120)}`); }
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
    return response.result.value;
  }
  async function wait(expression: string) {
    for (let i = 0; i < 100; i++) { if (await evaluate(`document.body && (${expression})`)) return; await delay(100); }
    throw new Error(`Timeout ${expression}`);
  }
  const base = vite.resolvedUrls!.local[0];
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['https://*'] });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 800, deviceScaleFactor: 1, mobile: true });
  assert.equal((await send('Page.navigate', { url: `${base}register` })).errorText, undefined, 'Navegação local');
  await wait("document.querySelector('.register-welcome-cta')?.checkVisibility({ visibilityProperty: true, opacityProperty: true })");
  assert.equal(await evaluate('document.querySelector(".register-welcome-cta").textContent.trim()'), 'Prosseguir');
  assert.equal(await evaluate('document.querySelector(".register-form") === null'), true);
  await evaluate('document.querySelector(".register-welcome-cta").click()');
  await wait("document.querySelector('.register-form input[type=email]') && document.body.innerText.includes('Cadastrar')");
  await wait("document.activeElement === document.querySelector('.register-form input[type=email]')");
  await evaluate(`(() => {
    const input = document.querySelector('input[type=email]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'teste@example.com');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('input[type=checkbox]').click();
  })()`);
  await wait("!document.querySelector('button[type=submit]').disabled");
  await evaluate("document.querySelector('form').requestSubmit(); document.querySelector('form').requestSubmit();");
  await wait("document.querySelector('button[type=submit]').disabled");
  assert.equal(registerRequests, 1, 'Cadastro não envia duas requisições simultâneas');
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth'), false, 'Cadastro sem overflow em 390 px');
  releaseRequest?.();
  await wait("location.pathname === '/verify-email'");
  await wait("document.querySelector('h1')?.textContent === 'Confira sua caixa de entrada'");
  assert.equal(await evaluate('document.querySelector(".verify-email-heading p").textContent.includes("você receberá um link e um código")'), true);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth'), false, 'Verificação sem overflow em 390 px');
  await evaluate("[...document.querySelectorAll('button')].find(button => button.textContent.includes('Reenviar código')).click(); [...document.querySelectorAll('button')].find(button => button.textContent.includes('Reenviar código'))?.click();");
  await wait("document.body.innerText.includes('Reenviar em')");
  const resendMessage = 'Confira seu e-mail. Se este endereço puder ser verificado, você receberá novas instruções.';
  await wait(`document.querySelector('.kindra-toast-mail[role=status] .kindra-toast-content span')?.textContent === ${JSON.stringify(resendMessage)}`);
  assert.equal(await evaluate('document.querySelector(".kindra-toast-mail .kindra-toast-content strong")'), null,
    'Toast de reenvio mantém a variante de e-mail sem título padrão');
  assert.equal(await evaluate('document.querySelectorAll(".kindra-toast-mail").length'), 1);
  assert.equal(await evaluate('document.querySelector(".verify-email-feedback") === null'), true, 'Reenvio bem-sucedido aparece no toast');
  assert.equal(verificationResends, 1, 'Reenvio de verificação não duplica requisições');
  await evaluate(`document.querySelector('.kindra-toast-mail button[aria-label="Dispensar notificação"]').click()`);
  await wait("document.querySelector('.kindra-toast-mail') === null");
  assert.equal(await evaluate('document.body.innerText.includes("Reenviar em")'), true, 'Dispensar o toast preserva o cooldown');
  assert.equal(verificationResends, 1, 'Dispensar o toast não chama a API');
  assert.equal((await send('Page.navigate', { url: `${base}forgot-password` })).errorText, undefined, 'Navegação local');
  await wait("!!document.querySelector('input[type=email]')");
  await evaluate(`(() => {
    const input = document.querySelector('input[type=email]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'teste@example.com');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await evaluate("document.querySelector('form').requestSubmit(); document.querySelector('form').requestSubmit();");
  await wait("document.body.innerText.includes('1 DE 3')");
  assert.equal(forgotRequests, 1, 'Recuperação não envia duas requisições simultâneas');
  await wait("document.body.innerText.includes('Pedir outro código em')");
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth'), false, 'Recuperação sem overflow em 390 px');
  for (const width of [1024, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth'), false, `Recuperação sem overflow em ${width} px`);
  }
  assert.equal((await send('Page.navigate', { url: `${base}__toast-fixture` })).errorText, undefined);
  await wait('!!window.toastFixture');
  const show = (input: { id?: string; message: string; appearance?: 'mail' }) =>
    evaluate(`new Promise(resolve => {
      window.toastFixture.showToast(${JSON.stringify({ type: 'success', title: 'Teste', ...input })});
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    })`);
  const toasts = () => evaluate<{ mail: boolean; message: string }[]>(`[...document.querySelectorAll('.kindra-toast')].map(toast => ({
    mail: toast.classList.contains('kindra-toast-mail'),
    message: toast.querySelector('.kindra-toast-content span').textContent,
  }))`);

  await show({ id: 'first', message: 'Primeira mensagem' });
  await wait("document.querySelector('.kindra-toast')?.textContent.includes('Primeira mensagem')");
  await show({ message: 'Primeira mensagem' });
  await show({ id: 'mail', message: 'Primeira mensagem', appearance: 'mail' });
  await wait("!!document.querySelector('.kindra-toast-mail')");
  await show({ message: 'Primeira mensagem', appearance: 'mail' });
  assert.deepEqual(await toasts(), [
    { mail: false, message: 'Primeira mensagem' },
    { mail: true, message: 'Primeira mensagem' },
  ], 'A mesma apresentação deduplica e apresentações distintas coexistem');

  await show({ id: 'second', message: 'Segunda mensagem', appearance: 'mail' });
  await wait("document.querySelectorAll('.kindra-toast').length === 3");
  await show({ id: 'second', message: 'Mensagem atualizada', appearance: 'mail' });
  await wait("document.querySelector('.kindra-toast:last-child .kindra-toast-content span')?.textContent === 'Mensagem atualizada'");
  await show({ id: 'second', message: 'Mensagem atualizada' });
  await wait("document.querySelector('.kindra-toast:last-child:not(.kindra-toast-mail) .kindra-toast-content span')?.textContent === 'Mensagem atualizada'");
  assert.deepEqual(await toasts(), [
    { mail: false, message: 'Primeira mensagem' },
    { mail: true, message: 'Primeira mensagem' },
    { mail: false, message: 'Mensagem atualizada' },
  ], 'Atualizar mensagem ou aparência do mesmo ID substitui o toast');

  await show({ message: 'Mensagem mais recente' });
  await wait("document.querySelectorAll('.kindra-toast').length === 3 && !document.querySelector('.kindra-toast:not(.kindra-toast-mail) .kindra-toast-content span').textContent.includes('Primeira mensagem')");
  assert.deepEqual((await toasts()).map(toast => toast.message), [
    'Primeira mensagem', 'Mensagem atualizada', 'Mensagem mais recente',
  ], 'O quarto toast retira o mais antigo');
  await evaluate('document.querySelector(".kindra-toast:last-child button").click()');
  await wait("document.querySelectorAll('.kindra-toast').length === 2");
  // HEAD and the current provider keep toasts until dismissed or evicted. There is no TTL.
  await delay(6000);
  assert.deepEqual((await toasts()).map(toast => toast.message), ['Primeira mensagem', 'Mensagem atualizada'],
    'Os toasts mantêm a política de permanência de HEAD');
  assert.deepEqual(runtimeErrors, []);
  console.log('PASS email browser: cadastro/verificação/recuperação sem envio duplo, loading, cooldown e larguras 390/1024/1440 px; toast de reenvio, deduplicação, substituição, fechamento e permanência');
} finally {
  releaseRequest?.();
  socket?.close();
  if (browser && browser.exitCode === null) { browser.kill('SIGTERM'); await once(browser, 'exit'); }
  await vite.close();
  rmSync(profile, { recursive: true, force: true });
}
