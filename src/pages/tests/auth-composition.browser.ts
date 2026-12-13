import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from 'vite';

const outputDir = '/tmp/kindra-auth-composition';
mkdirSync(outputDir, { recursive: true });
const profile = mkdtempSync(path.join(os.tmpdir(), 'kindra-auth-composition-'));
const binary = process.env.EXERCISE_TEST_CHROMIUM ?? path.join(os.homedir(), '.cache/ms-playwright/chromium-1243/chrome-linux64/chrome');
let browser: ChildProcess | undefined;
let socket: WebSocket | undefined;
const vite = await createServer({ cacheDir: path.join(profile, 'vite-cache'), plugins: [{
  name: 'auth-composition-fixtures', configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (!req.url?.startsWith('/api/')) return next();
      res.setHeader('Content-Type', 'application/json');
      if (req.url === '/api/auth/me') { res.statusCode = 401; res.end('{}'); return; }
      res.end('{}');
    });
  },
}], server: { host: '127.0.0.1', port: 0, hmr: false }, appType: 'spa' });

try {
  await vite.listen();
  assert.equal((await fetch(vite.resolvedUrls!.local[0])).status, 200, 'Vite responde em loopback');
  const url = vite.resolvedUrls!.local[0];
  assert.ok(existsSync(binary), `Chromium ausente: ${binary}`);
  browser = spawn(binary, ['--headless=new', '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  browser.stderr!.on('data', chunk => { stderr += chunk; });
  for (let i = 0; i < 100 && !stderr.includes('DevTools listening on'); i++) { if (browser.exitCode !== null) throw new Error(stderr.slice(-500)); await delay(100); }
  const endpoint = stderr.match(/DevTools listening on (ws:\/\/\S+)/)?.[1]; assert.ok(endpoint);
  socket = new WebSocket(endpoint); await once(socket, 'open');
  let nextId = 0;
  let sessionId: string | undefined;
  const pending = new Map<number, { resolve: (value: any) => void; reject: (error: Error) => void }>();
  socket.addEventListener('message', event => {
    const message = JSON.parse(String(event.data));
    const handler = pending.get(message.id);
    if (handler) { pending.delete(message.id); if (message.error) handler.reject(new Error(message.error.message)); else handler.resolve(message.result); }
  });
  function send(method: string, params: object = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      const id = ++nextId; const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout ${method} ${JSON.stringify(params)}`)); }, 15000);
      pending.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject });
      socket!.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
  async function evaluate<T = unknown>(expression: string): Promise<T> {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
    return response.result.value;
  }
  async function wait(expression: string) {
    for (let i = 0; i < 150; i++) { if (await evaluate(`document.body && (${expression})`)) return; await delay(100); }
    throw new Error(`Timeout ${expression}`);
  }
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['https://*'] });
  await send('Runtime.enable'); await send('Page.enable');
  const sizes = [[360, 740], [390, 844], [430, 900], [1280, 900], [1600, 900]];
  const screens = [
    { page: 'login', name: 'login', guardian: '.login-guardian', intro: '.login-intro', action: '.login-form' },
    { page: 'register', name: 'welcome', guardian: '.register-welcome-guardian', intro: '.register-welcome .welcome-speech', action: '.register-welcome-cta' },
    { page: 'register', name: 'identity', guardian: '.register-identity-guardian', intro: '.register-identity-speech', action: '.register-form' },
  ];
  for (const screen of screens) {
    assert.equal((await send('Page.navigate', { url: `${url}${screen.page}` })).errorText, undefined, 'Navegação local');
    if (screen.name === 'identity') {
      await wait("document.querySelector('.register-welcome-cta')?.checkVisibility({ visibilityProperty: true, opacityProperty: true })");
      await evaluate('document.querySelector(".register-welcome-cta").click()');
    }
    await wait(`document.querySelector('${screen.guardian} img')?.naturalWidth > 0 && !!document.querySelector('${screen.action}')`);
    if (screen.page === 'register') {
      await evaluate(`document.querySelector('${screen.guardian}').scrollIntoView({ block: "center", behavior: "instant" })`);
      await wait(`!!document.querySelector('${screen.guardian} video:not([hidden])') && !document.querySelector('${screen.guardian} video').paused`);
      assert.equal(await evaluate(`(() => {
        const video = document.querySelector('${screen.guardian} video');
        return video.loop && video.muted && video.playsInline;
      })()`), true, `${screen.name}: vídeo em loop, sem áudio e inline`);
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await wait(`document.querySelector('${screen.guardian} img:not([hidden])')?.naturalWidth > 0`);
      assert.equal(await evaluate(`[...document.querySelectorAll('${screen.intro} span')].every(span => getComputedStyle(span).opacity === '1')`), true,
        `${screen.name}: diálogo visível com movimento reduzido`);
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
      await wait(`!!document.querySelector('${screen.guardian} video:not([hidden])')`);
    }
    for (const [width, height] of sizes) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
      await delay(180);
      const geometry = await evaluate<{ overflow: boolean; titleClear: boolean; actionClear: boolean }>(`(() => {
        const guardian = document.querySelector('${screen.guardian}').getBoundingClientRect();
        const intro = document.querySelector('${screen.intro}').getBoundingClientRect();
        const action = document.querySelector('${screen.action}').getBoundingClientRect();
        const clearOf = target => guardian.right <= target.left + 2 || guardian.left >= target.right - 2
          || guardian.bottom <= target.top + 2 || guardian.top >= target.bottom - 2;
        return { overflow: document.documentElement.scrollWidth > innerWidth,
          titleClear: ${screen.page === 'login'} ? guardian.left >= intro.right - 2 : clearOf(intro),
          actionClear: ${screen.page === 'login'} ? guardian.bottom <= action.top + 2 : clearOf(action) };
      })()`);
      assert.equal(geometry.overflow, false, `${screen.name} ${width}: horizontal overflow`);
      assert.ok(geometry.titleClear, `${screen.name} ${width}: Guardian cobre o título`);
      if (width < 600 || screen.page === 'register') {
        assert.ok(geometry.actionClear, `${screen.name} ${width}: Guardian cobre a ação`);
      }
      const metrics = await send('Page.getLayoutMetrics');
      const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: metrics.cssContentSize.height, scale: 1 } });
      writeFileSync(path.join(outputDir, `${screen.name}-${width}.png`), Buffer.from(screenshot.data, 'base64'));
    }
  }
  console.log(`PASS Auth composition: login e cenas do cadastro sem overflow em cinco larguras; reprodução, movimento reduzido e capturas em ${outputDir}`);
} finally {
  socket?.close();
  if (browser && browser.exitCode === null) { browser.kill('SIGTERM'); await once(browser, 'exit'); }
  await vite.close(); rmSync(profile, { recursive: true, force: true });
}
