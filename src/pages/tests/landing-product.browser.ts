import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from 'vite';

const outputDir = '/tmp/kindra-landing-product';
mkdirSync(outputDir, { recursive: true });
const profile = mkdtempSync(path.join(os.tmpdir(), 'kindra-landing-product-'));
const binary = process.env.EXERCISE_TEST_CHROMIUM ?? path.join(os.homedir(), '.cache/ms-playwright/chromium-1243/chrome-linux64/chrome');
let browser: ChildProcess | undefined;
let socket: WebSocket | undefined;
const vite = await createServer({ cacheDir: path.join(profile, 'vite-cache'), server: { host: '127.0.0.1', port: 0, hmr: false }, appType: 'spa' });

try {
  await vite.listen();
  assert.equal((await fetch(vite.resolvedUrls!.local[0])).status, 200, 'Vite responde em loopback');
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
  async function wait(expression: string, description: string) {
    for (let attempt = 0; attempt < 80; attempt++) {
      if (await evaluate(expression)) return;
      await delay(100);
    }
    assert.fail(description);
  }
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['https://*'] });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.systemRevealCalls = [];
    const nativeAnimate = Element.prototype.animate;
    Element.prototype.animate = function(keyframes, options) {
      if (this.matches('.landing-system-intro h2, .landing-pillar')) {
        window.systemRevealCalls.push({
          target: this.id || this.querySelector('h3').textContent,
          keyframes, options,
        });
      }
      return nativeAnimate.call(this, keyframes, options);
    };
  ` });
  assert.equal((await send('Page.navigate', { url: vite.resolvedUrls!.local[0] })).errorText, undefined, 'Navegação local');
  for (let i = 0; i < 100 && !(await evaluate('!!document.querySelector(".landing-product-gallery")')); i++) await delay(100);
  assert.equal(await evaluate('document.querySelectorAll(".landing-product-gallery img").length'), 5);
  assert.equal(await evaluate('[...document.querySelectorAll(".landing-product-gallery img")].some(image => image.src.includes("kindra-interface"))'), false);

  assert.equal(await evaluate('document.querySelector("#hero-title").textContent'), 'Continue.');
  assert.deepEqual(await evaluate('[...document.querySelectorAll(".hero-actions a")].map(a => a.getAttribute("href"))'), ['/register', '/login']);
  assert.equal(await evaluate('document.querySelector(".landing-hero .landing-scroll-cue").getAttribute("href")'), '#disciplina');
  for (let i = 0; i < 80 && !(await evaluate('!!document.querySelector(".hero-recharge-toggle")')); i++) await delay(100);
  await wait('!!document.querySelector(".hero-recharge-video") && !document.querySelector(".hero-recharge-video").paused', 'Recharge inicia a reprodução');
  assert.equal(await evaluate(`(() => {
    const video = document.querySelector('.hero-recharge-video');
    return video && !video.paused && video.muted && video.loop && video.playsInline
      && video.videoWidth === 896 && video.videoHeight === 864 && video.duration === 12;
  })()`), true, 'Recharge plays as inline transparent media');
  await evaluate('document.querySelector(".hero-recharge-toggle").click()');
  assert.equal(await evaluate('document.querySelector(".hero-recharge-video").paused'), true);
  await evaluate('document.querySelector(".hero-recharge-toggle").click()');
  assert.equal(await evaluate('document.querySelectorAll(".landing-pillar video").length'), 0);
  assert.equal(await evaluate(`document.querySelectorAll('.landing-micro-card[data-motion="paused"]').length`), 3);

  assert.equal(await evaluate('window.systemRevealCalls.length'), 0, 'System reveal waits for scrolling');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  await evaluate('document.querySelector("#sistema").scrollIntoView({ behavior: "instant" })');
  for (let i = 0; i < 50 && !(await evaluate('window.systemRevealCalls.length === 4')); i++) await delay(100);
  assert.deepEqual(await evaluate('window.systemRevealCalls.map(call => call.target)'), ['system-title', 'Treino', 'Nutrição', 'Evolução']);
  assert.deepEqual(await evaluate('window.systemRevealCalls.map(call => call.options.duration)'), [650, 540, 540, 540]);
  assert.deepEqual(await evaluate('window.systemRevealCalls.map(call => call.options.delay)'), [0, 180, 300, 420]);
  assert.deepEqual(await evaluate('window.systemRevealCalls.map(call => call.keyframes[0].transform)'), [
    'translate(-28px, 8px)', 'translateY(16px)', 'translateY(16px)', 'translateY(16px)',
  ]);
  await delay(1050);
  assert.equal(await evaluate(`document.querySelectorAll('.landing-micro-card[data-motion="playing"]').length`), 3,
    'Each demo runs only when it becomes visible');
  assert.equal(await evaluate(`(() => {
    const targets = [...document.querySelectorAll('.landing-system-intro h2, .landing-pillar')];
    return targets.every(target => getComputedStyle(target).opacity === '1'
      && getComputedStyle(target).transform === 'none');
  })()`), true, 'Reveal finishes in the original visible layout');
  await evaluate('scrollTo({ top: 0, behavior: "instant" })');
  await delay(100);
  assert.equal(await evaluate(`document.querySelectorAll('.landing-micro-card[data-motion="paused"]').length`), 3);
  await evaluate('document.querySelector("#sistema").scrollIntoView({ behavior: "instant" })');
  await delay(200);
  assert.equal(await evaluate('window.systemRevealCalls.length'), 4, 'System reveal runs once per mount');
  for (let i = 0; i < 50 && (await evaluate('document.querySelectorAll(".landing-micro-card[data-motion]").length')); i++) await delay(100);
  assert.equal(await evaluate('document.querySelectorAll(".landing-micro-card[data-motion]").length'), 0,
    'Demos stop in their static final state');
  await evaluate('scrollTo({ top: 0, behavior: "instant" })');
  await send('Emulation.clearDeviceMetricsOverride');
  await delay(150);

  assert.equal(await evaluate('document.querySelector(".discipline-video") === null'), true, 'Discipline video waits until visible');
  await evaluate('document.querySelector("#disciplina").scrollIntoView({ behavior: "instant" })');
  for (let i = 0; i < 50 && !(await evaluate('document.querySelector(".discipline-video")?.readyState >= 2')); i++) await delay(100);
  assert.deepEqual(await evaluate(`(() => {
    const video = document.querySelector('.discipline-video');
    return {
      playing: !video.paused, muted: video.muted, loop: video.loop,
      inline: video.playsInline, controls: video.controls,
      width: video.videoWidth, height: video.videoHeight,
      decorative: video.closest('[aria-hidden="true"]') !== null,
    };
  })()`), { playing: true, muted: true, loop: true, inline: true, controls: false, width: 960, height: 1080, decorative: true });
  await evaluate('const discipline = document.querySelector(".discipline-video"); discipline.currentTime = discipline.duration - 0.2');
  await delay(700);
  assert.equal(await evaluate('document.querySelector(".discipline-video").currentTime < 2'), true, 'Discipline video loops');
  await evaluate('scrollTo({ top: 0, behavior: "instant" })');
  await delay(150);
  assert.equal(await evaluate('document.querySelector(".discipline-video") === null'), true, 'Offscreen discipline video is released');
  await evaluate('document.querySelector("#disciplina").scrollIntoView({ behavior: "instant" })');
  for (let i = 0; i < 50 && !(await evaluate('!!document.querySelector(".discipline-video")')); i++) await delay(100);

  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await delay(150);
  assert.equal(await evaluate('document.querySelector(".hero-recharge-video")'), null);
  assert.equal(await evaluate('document.querySelector(".hero-recharge-poster").naturalWidth'), 896);
  assert.equal(await evaluate('document.querySelector(".discipline-video") === null'), true, 'Reduced motion removes discipline video');
  assert.equal(await evaluate('document.querySelector(".discipline-poster").naturalWidth'), 960);

  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await delay(150);
  await evaluate('document.querySelector(".discipline-video").dispatchEvent(new Event("error"))');
  await delay(150);
  assert.equal(await evaluate('document.querySelector(".discipline-video") === null'), true, 'Discipline error keeps the poster');
  assert.equal(await evaluate('document.querySelector(".discipline-poster").naturalWidth'), 960);

  assert.equal(await evaluate('document.querySelectorAll(".landing-micro-card").length'), 3);
  assert.equal(await evaluate('document.querySelector(".landing-guardian-moment .landing-streak-label").textContent'), 'Ofensiva');
  assert.equal(await evaluate('document.querySelector(".landing-streak video") === null'), true, 'Ofensiva aguarda a seção entrar na viewport');
  await evaluate('document.querySelector(".landing-streak").scrollIntoView({ block: "center", behavior: "instant" })');
  await wait(`(() => {
    const video = document.querySelector('.landing-streak video');
    return video && !video.paused && video.loop && video.muted && video.playsInline && video.currentTime > 0;
  })()`, 'Ofensiva reproduz em loop ao entrar na viewport');
  await evaluate('document.querySelector(".landing-streak-playback").click()');
  await wait('document.querySelector(".landing-streak video")?.paused', 'Controle pausa a Ofensiva');
  const pausedAt = await evaluate('document.querySelector(".landing-streak video").currentTime');
  await evaluate('scrollTo({ top: 0, behavior: "instant" })');
  await delay(150);
  await evaluate('document.querySelector(".landing-streak").scrollIntoView({ block: "center", behavior: "instant" })');
  await delay(200);
  assert.equal(await evaluate('document.querySelector(".landing-streak video").paused'), true, 'Pausa manual persiste ao retornar à seção');
  assert.equal(await evaluate('document.querySelector(".landing-streak video").currentTime'), pausedAt);
  await evaluate('document.querySelector(".landing-streak-playback").click()');
  await wait('document.querySelector(".landing-streak video").currentTime > ' + pausedAt, 'Controle retoma a reprodução');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const streakPoster = `document.querySelector('.landing-streak img[src$="-poster.webp"]')?.naturalWidth === 432
    && document.querySelector('.landing-streak video') === null`;
  await wait(streakPoster, 'Movimento reduzido exibe o poster da Ofensiva');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await wait('!!document.querySelector(".landing-streak video") && !document.querySelector(".landing-streak video").paused', 'Ofensiva retoma ao liberar movimento');
  await evaluate('document.querySelector(".landing-streak video").dispatchEvent(new Event("error"))');
  await wait(streakPoster, 'Falha de mídia exibe o poster da Ofensiva');
  assert.equal(await evaluate('document.querySelector(".landing-guardian-moment h2 span").textContent'), 'Continue mesmo assim.');

  assert.equal(await evaluate('document.querySelectorAll(".context-guardian-video").length'), 0, 'Context videos wait until visible');
  for (const { scene, width, height } of [
    { scene: 'trophy', width: 720, height: 720 },
  ]) {
    const container = `.landing-context-guardian--${scene}`;
    await evaluate(`document.querySelector('${container}').scrollIntoView({ behavior: "instant", block: "center" })`);
    for (let i = 0; i < 50 && !(await evaluate(`document.querySelector('${container} video')?.readyState >= 2`)); i++) await delay(100);
    assert.equal(await evaluate(`(() => {
      const video = document.querySelector('${container} video');
      return !video.paused && video.muted && video.loop && video.playsInline && !video.controls
        && video.videoWidth === ${width} && video.videoHeight === ${height}
        && video.closest('[aria-hidden="true"]') !== null;
    })()`), true, `${scene} plays as decorative inline media`);
    await evaluate(`document.querySelector('${container} video').currentTime = document.querySelector('${container} video').duration - 0.2`);
    await delay(650);
    assert.equal(await evaluate(`document.querySelector('${container} video').currentTime < 2`), true, `${scene} loops`);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await delay(150);
    assert.equal(await evaluate(`document.querySelector('${container} video') === null && document.querySelector('${container} img').naturalWidth === ${width}`), true, `${scene} keeps its poster under reduced motion`);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    for (let i = 0; i < 50 && !(await evaluate(`!!document.querySelector('${container} video')`)); i++) await delay(100);
    await evaluate(`document.querySelector('${container} video').dispatchEvent(new Event('error'))`);
    await delay(150);
    assert.equal(await evaluate(`document.querySelector('${container} video') === null && document.querySelector('${container} img').naturalWidth === ${width}`), true, `${scene} falls back after a media error`);
  }

  await evaluate('document.querySelector(".product-carousel-window").scrollIntoView({ behavior: "instant" })');
  assert.equal(await evaluate('document.querySelectorAll(".product-carousel-indicators i").length'), 3);
  assert.equal(await evaluate('document.querySelectorAll(".product-showcase button[aria-label*=Pausar]").length'), 0);
  for (let i = 0; i < 50 && !(await evaluate('document.querySelector(".product-carousel-indicators [aria-pressed=true] i").getAnimations().length === 1')); i++) await delay(100);
  assert.equal(await evaluate('document.querySelector(".product-carousel-indicators [aria-pressed=true] i").getAnimations()[0].effect.getTiming().duration'), 8000);
  await evaluate('document.querySelector("figure[aria-roledescription=carrossel]").focus()');
  await delay(100);
  const frozenProgress = await evaluate<number>('document.querySelector(".product-carousel-indicators [aria-pressed=true] i").getAnimations()[0].currentTime');
  await delay(150);
  assert.equal(await evaluate('document.querySelector(".product-carousel-indicators [aria-pressed=true] i").getAnimations()[0].currentTime'), frozenProgress, 'Progress pauses with focus');
  await evaluate('document.activeElement.blur()');
  assert.equal(await evaluate('document.querySelector(".product-mode button").getAttribute("aria-pressed")'), 'true');
  await evaluate('document.querySelectorAll(".product-mode button")[1].click()');
  await delay(100);
  assert.equal(await evaluate('document.querySelector(".landing-product-figure").dataset.mode'), 'manual');
  assert.equal(await evaluate('document.querySelector(".product-carousel-indicators [aria-pressed=true] i").getAnimations().length'), 0);
  await evaluate('document.querySelector(".product-mode button").click()');
  await delay(100);
  assert.equal(await evaluate('document.querySelector(".landing-product-figure").dataset.mode'), 'auto');
  assert.equal(await evaluate('document.querySelector(".product-carousel-indicators [aria-pressed=true] i").getAnimations()[0].effect.getTiming().duration'), 8000);
  await evaluate(`document.querySelector('[aria-label="Próxima captura"]').click()`);
  await delay(800);
  assert.equal(await evaluate('document.querySelector(".product-current-label").textContent'), 'Nutrição');

  for (const title of ['Seu dia', 'Nutrição', 'Treinos']) {
    await evaluate(`document.querySelector('[aria-label="Mostrar ${title}"]').click()`);
    await delay(800);
    const capture = await evaluate<{ ratioError: number; innerScroll: boolean; contained: boolean }>(`(() => {
      const image = document.querySelector('.product-carousel-slide[aria-hidden="false"] img');
      const rect = image.getBoundingClientRect();
      const area = document.querySelector('.product-carousel-window').getBoundingClientRect();
      return {
        ratioError: Math.abs(rect.width / rect.height - image.naturalWidth / image.naturalHeight),
        innerScroll: image.parentElement.scrollHeight > image.parentElement.clientHeight + 1,
        contained: rect.top >= area.top - 1 && rect.bottom <= area.bottom + 1,
      };
    })()`);
    assert.ok(capture.ratioError < 0.001, `${title}: natural image proportion`);
    assert.equal(capture.innerScroll, false, `${title}: no internal scrolling`);
    assert.equal(capture.contained, true, `${title}: complete screenshot`);
  }

  for (const [width, height] of [[360, 740], [390, 844], [430, 900], [1280, 900], [1600, 900]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await evaluate('document.querySelector(".landing-product").scrollIntoView()');
    await delay(220);
    const geometry = await evaluate<{ overflow: boolean; loaded: boolean; rect: { x: number; y: number; width: number; height: number } }>(`(() => {
      const section = document.querySelector('.landing-product');
      const rect = section.getBoundingClientRect();
      const images = [...section.querySelectorAll('.product-carousel-slide[aria-hidden="false"] img')];
      return { overflow: document.documentElement.scrollWidth > innerWidth, loaded: images.every(image => image.complete && image.naturalWidth > 0),
        rect: { x: rect.x, y: rect.y + scrollY, width: rect.width, height: rect.height } };
    })()`);
    assert.equal(geometry.overflow, false, `${width}: horizontal overflow`);
    assert.equal(geometry.loaded, true, `${width}: imagem do produto não carregou`);
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: geometry.rect.x, y: geometry.rect.y, width: geometry.rect.width, height: geometry.rect.height, scale: 1 } });
    writeFileSync(path.join(outputDir, `product-${width}.png`), Buffer.from(screenshot.data, 'base64'));
  }
  console.log(`PASS Landing: reveal sequencial único; Hero, Disciplina, micro cards, cena do troféu e Ofensiva; reprodução, visibilidade, movimento reduzido e fallback; CTAs, galeria e overflow em 360/390/430/laptop/desktop; screenshots ${outputDir}`);
} finally {
  socket?.close();
  if (browser && browser.exitCode === null) { browser.kill('SIGTERM'); await once(browser, 'exit'); }
  await vite.close(); rmSync(profile, { recursive: true, force: true });
}
