import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173';
const INQUIRIES_FILE = path.resolve('.data', 'inquiries.json');

let failures = 0;
function check(name, condition, detail = '') {
  if (condition) {
    console.log('PASS', name);
  } else {
    failures += 1;
    console.log('FAIL', name, detail);
  }
}

function localISODate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function readInquiries() {
  try {
    return JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf8'));
  } catch {
    return [];
  }
}

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--ignore-gpu-blocklist', '--hide-scrollbars'],
});

async function waitReady(page) {
  await page.locator('text=Preparing your 3D studio').waitFor({ state: 'detached', timeout: 40000 }).catch(() => {});
  await page.waitForTimeout(900);
}

// ---------- Desktop ----------
const desktop = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ['clipboard-read', 'clipboard-write'],
});
const page = await desktop.newPage();
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push(err.message));

await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await waitReady(page);

const bodyText = () => page.locator('body').innerText();
const panel = page.locator('aside[aria-label="Build your Apex GT"]');

check('default price $72,100', (await panel.innerText()).includes('$72,100'));
check('default build code APX-MS-F20', (await panel.innerText()).includes('APX-MS-F20'));
check('default URL params', page.url().includes('paint=matte-slate') && page.url().includes('wheels=forged-20') && page.url().includes('light=dark-studio') && page.url().includes('view=hero'), page.url());

// Paint swap
await page.getByRole('radio', { name: /Racing Red paint/ }).click();
await page.waitForTimeout(250);
check('paint swap -> $72,350', (await panel.innerText()).includes('$72,350'));
check('paint swap -> APX-RR-F20', (await panel.innerText()).includes('APX-RR-F20'));
check('paint radio checked', (await page.getByRole('radio', { name: /Racing Red paint/ }).getAttribute('aria-checked')) === 'true');

// Wheel swap
await page.getByRole('radio', { name: /Sport Multi-Spoke/ }).click();
await page.waitForTimeout(250);
check('wheel swap -> $69,950', (await panel.innerText()).includes('$69,950'));
check('wheel swap -> APX-RR-S19', (await panel.innerText()).includes('APX-RR-S19'));

// Lighting
await page.getByRole('radio', { name: 'Daylight' }).click();
await page.waitForTimeout(700);
check('daylight data-mode', (await page.locator('.app-shell').getAttribute('data-mode')) === 'daylight');
check('daylight URL', page.url().includes('light=daylight'));
await page.getByRole('radio', { name: 'Dark studio' }).click();
await page.waitForTimeout(700);
check('dark data-mode', (await page.locator('.app-shell').getAttribute('data-mode')) === 'dark-studio');

// Camera presets
for (const label of ['Side', 'Rear', 'Wheel', 'Front']) {
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.waitForTimeout(900);
  check(`camera ${label} pressed`, (await page.getByRole('button', { name: label, exact: true }).getAttribute('aria-pressed')) === 'true');
  check(`camera ${label} URL`, page.url().includes(`view=${label.toLowerCase()}`), page.url());
}
check('hero copy hidden on non-hero', (await page.locator('section[aria-hidden="true"]').count()) > 0);

await page.getByRole('button', { name: 'Hero', exact: true }).click();
await page.waitForTimeout(900);
check('camera Hero pressed', (await page.getByRole('button', { name: 'Hero', exact: true }).getAttribute('aria-pressed')) === 'true');
check('hero auto-rotate on', (await page.getByRole('button', { name: 'Pause auto-rotate' }).count()) === 1);

// Manual orbit cancels auto-rotate
const canvas = page.locator('canvas').first();
const box = await canvas.boundingBox();
await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.55);
await page.mouse.down();
await page.mouse.move(box.x + box.width * 0.58, box.y + box.height * 0.58, { steps: 12 });
await page.mouse.up();
await page.waitForTimeout(400);
check('drag orbit pauses auto-rotate', (await page.getByRole('button', { name: 'Start auto-rotate' }).count()) === 1);
await page.mouse.wheel(0, -400);
await page.waitForTimeout(300);

// Keyboard swatch selection
const titanium = page.getByRole('radio', { name: /Liquid Titanium paint/ });
await titanium.focus();
await page.keyboard.press('Space');
await page.waitForTimeout(300);
check('keyboard swatch selects Liquid Titanium', (await titanium.getAttribute('aria-checked')) === 'true');
check('keyboard swatch -> $70,400', (await panel.innerText()).includes('$70,400'));
check('keyboard swatch -> APX-LT-S19', (await panel.innerText()).includes('APX-LT-S19'));

// Copy build code
await page.getByRole('button', { name: 'Copy build code APX-LT-S19' }).click();
await page.getByRole('status').waitFor({ timeout: 3000 });
const toastText = await page.getByRole('status').innerText();
check('copy code toast', toastText.includes('APX-LT-S19'), toastText);

// Inquiry modal (quote entry, then switch to test-drive)
await panel.getByRole('button', { name: 'Request quote', exact: true }).click();
const dialog = page.getByRole('dialog');
await dialog.waitFor({ timeout: 3000 });
await page.waitForTimeout(500);
check('quote modal title', (await dialog.innerText()).includes('Request your quote.'));
check('quote intent preselected', (await dialog.getByRole('radio', { name: 'Request quote' }).getAttribute('aria-checked')) === 'true');
await dialog.getByRole('radio', { name: 'Test drive' }).click();
await page.waitForTimeout(250);
check('intent switch title', (await dialog.innerText()).includes('Book your test drive.'));
check('build card shows config', (await dialog.innerText()).includes('Liquid Titanium · 19" Sport Multi-Spoke') && (await dialog.innerText()).includes('$70,400'));

await dialog.getByRole('button', { name: /Confirm test drive/ }).click();
await page.waitForTimeout(300);
const dialogText = await dialog.innerText();
check('validation name', dialogText.includes('Please enter your full name.'));
check('validation email', dialogText.includes('Enter a valid email address.'));
check('validation phone', dialogText.includes('Enter a valid phone number'));
check('validation date', dialogText.includes('Choose a preferred date.'));
check('focus moved to name', (await page.evaluate(() => document.activeElement?.id)) === 'name');

await page.locator('#name').fill('Jordan Rivera');
await page.locator('#email').fill('jordan@example.com');
await page.locator('#phone').fill('+1 415 555 0134');
await page.locator('#preferred-date').fill(localISODate(3));

const beforeCount = readInquiries().length;
await dialog.getByRole('button', { name: /Confirm test drive/ }).click();
await dialog.getByText('Your seat is reserved.').waitFor({ timeout: 8000 });
const successText = await dialog.innerText();
const refMatch = successText.match(/APX-[A-F0-9]{6}/);
check('success confirmation title', successText.includes('Your seat is reserved.'));
check('success shows reference', Boolean(refMatch), successText.slice(0, 300));
check('success shows build + total', successText.includes('APX-LT-S19') && successText.includes('$70,400'));
check('success shows customer email', successText.includes('jordan@example.com'));
check('success shows finish', successText.includes('Liquid Titanium · 19" Sport Multi-Spoke'));

const saved = readInquiries();
const record = saved[saved.length - 1];
check('inquiry persisted', saved.length === beforeCount + 1 && record?.reference === refMatch?.[0], JSON.stringify(record)?.slice(0, 200));
check('record build code', record?.build_code === 'APX-LT-S19');
check('record intent test-drive', record?.intent === 'test-drive');
check('record customer', record?.name === 'Jordan Rivera' && record?.email === 'jordan@example.com' && record?.phone === '+1 415 555 0134' && record?.preferred_date === localISODate(3));
check('record config paint', record?.configuration?.selected_options?.paint?.id === 'liquid-titanium');
check('record config wheels', record?.configuration?.selected_options?.wheels?.id === 'sport-19');
check('record config lighting', record?.configuration?.selected_options?.lighting === 'dark-studio');
check('record total', record?.configuration?.total_price === 70400);
check('record vehicle', record?.vehicle_id === 'apex-gt-2026');
check('record source url', typeof record?.source_url === 'string' && record.source_url.startsWith(BASE));

await dialog.getByRole('button', { name: 'Done' }).click();
await page.waitForTimeout(600);
check('dialog closes after Done', (await page.getByRole('dialog').count()) === 0);

// Escape closes modal
await panel.getByRole('button', { name: 'Book test drive', exact: true }).click();
await page.getByRole('dialog').waitFor({ timeout: 3000 });
await page.waitForTimeout(400);
await page.keyboard.press('Escape');
await page.waitForTimeout(600);
check('Escape closes dialog', (await page.getByRole('dialog').count()) === 0);
check('focus restored to trigger', await page.evaluate(() => document.activeElement?.textContent?.includes('Book test drive') ?? false));

check('desktop console clean', errors.length === 0, errors.join(' | ').slice(0, 500));
await desktop.close();

// API edge cases (server-side checks, kept outside the browser so HTTP errors don't pollute console logs)
const countBeforeApi = readInquiries().length;
const invalidHttp = await fetch(`${BASE}/api/inquiries`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ customer: { name: 'A' } }),
});
const invalidBody = await invalidHttp.json();
check('API rejects invalid payload', invalidHttp.status === 400 && invalidBody.ok === false && Boolean(invalidBody.fields?.email), JSON.stringify(invalidBody));

const honeypotHttp = await fetch(`${BASE}/api/inquiries`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    honeypot: 'bot',
    intent: 'test-drive',
    customer: { name: 'Bot', email: 'bot@example.com', phone: '4155550134', preferredDate: '2099-01-01' },
    build: { vehicle_id: 'apex-gt-2026', build_code: 'APX-MS-F20', total_price: 72100, selected_options: {} },
  }),
});
const honeypotBody = await honeypotHttp.json();
check('API honeypot accepted silently', honeypotHttp.status === 201 && honeypotBody.persisted === false, JSON.stringify(honeypotBody));
check('API honeypot not saved', readInquiries().length === countBeforeApi);

const getStatus = (await fetch(`${BASE}/api/inquiries`)).status;
check('API rejects GET', getStatus === 405);

// ---------- Loading fallback (delayed model) ----------
const loadCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const loadPage = await loadCtx.newPage();
await loadPage.route('**/models/apex-gt.glb', async (route) => {
  await new Promise((resolve) => setTimeout(resolve, 2500));
  await route.continue();
});
const loadStart = Date.now();
await loadPage.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await loadPage.locator('text=Preparing your 3D studio').waitFor({ timeout: 5000 });
const hasPoster = await loadPage.locator('img[src="/poster.webp"]').count();
const posterLoaded = await loadPage.locator('img[src="/poster.webp"]').evaluate((img) => img.complete && img.naturalWidth > 0).catch(() => false);
check('loading veil visible while streaming', true);
check('poster image present + loaded during load', hasPoster === 1 && posterLoaded);
await loadPage.screenshot({ path: path.resolve('shots', 'loading.png') });
await loadPage.locator('text=Preparing your 3D studio').waitFor({ state: 'detached', timeout: 40000 });
const readyMs = Date.now() - loadStart;
console.log('INFO ready after delayed model (ms):', readyMs);
check('loading veil detaches once ready', true);
await loadCtx.close();

// ---------- Reduced motion ----------
const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const rmPage = await rmCtx.newPage();
const rmErrors = [];
rmPage.on('pageerror', (err) => rmErrors.push(err.message));
await rmPage.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await waitReady(rmPage);
check('reduced motion: auto-rotate off', (await rmPage.getByRole('button', { name: 'Start auto-rotate' }).count()) === 1);
await rmPage.getByRole('button', { name: 'Side', exact: true }).click();
await rmPage.waitForTimeout(250);
check('reduced motion: preset switches instantly', (await rmPage.getByRole('button', { name: 'Side', exact: true }).getAttribute('aria-pressed')) === 'true');
check('reduced motion: no page errors', rmErrors.length === 0, rmErrors.join(' | '));
await rmCtx.close();

// ---------- Mobile ----------
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const mPage = await mobile.newPage();
const mErrors = [];
mPage.on('console', (msg) => {
  if (msg.type() === 'error') mErrors.push(msg.text());
});
mPage.on('pageerror', (err) => mErrors.push(err.message));
await mPage.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await waitReady(mPage);
await mPage.screenshot({ path: path.resolve('shots', 'm-final-hero.png') });

await mPage.getByRole('button', { name: 'Customise' }).click();
await mPage.waitForTimeout(700);
check('mobile sheet expands', (await mPage.getByRole('button', { name: 'Close', exact: true }).getAttribute('aria-expanded')) === 'true');
await mPage.getByRole('radio', { name: /Racing Red paint/ }).click();
await mPage.waitForTimeout(300);
check('mobile paint swap -> $72,350', (await mPage.locator('body').innerText()).includes('$72,350'));
check('mobile paint swap -> APX-RR-F20', (await mPage.locator('body').innerText()).includes('APX-RR-F20'));

await mPage.getByRole('button', { name: 'Close', exact: true }).click();
await mPage.waitForTimeout(700);
await mPage.getByRole('button', { name: 'Side', exact: true }).click();
await mPage.waitForTimeout(1100);
await mPage.screenshot({ path: path.resolve('shots', 'm-final-side.png') });

await mPage.getByRole('button', { name: 'Book test drive', exact: true }).click();
const mDialog = mPage.getByRole('dialog');
await mDialog.waitFor({ timeout: 3000 });
await mPage.waitForTimeout(500);
await mPage.locator('#name').fill('Sam Okafor');
await mPage.locator('#email').fill('sam@example.com');
await mPage.locator('#phone').fill('+44 20 7946 0958');
await mPage.locator('#preferred-date').fill(localISODate(5));
const beforeMobile = readInquiries().length;
await mDialog.getByRole('button', { name: /Confirm test drive/ }).click();
await mDialog.getByText('Your seat is reserved.').waitFor({ timeout: 8000 });
const mSuccess = await mDialog.innerText();
check('mobile success confirmation', mSuccess.includes('Your seat is reserved.') && mSuccess.includes('APX-RR-F20') && mSuccess.includes('$72,350'));
await mPage.screenshot({ path: path.resolve('shots', 'm-final-success.png') });
const mSaved = readInquiries();
const mRecord = mSaved[mSaved.length - 1];
check('mobile inquiry persisted with exact build', mSaved.length === beforeMobile + 1 && mRecord?.build_code === 'APX-RR-F20' && mRecord?.configuration?.selected_options?.paint?.id === 'racing-red' && mRecord?.configuration?.total_price === 72350 && mRecord?.configuration?.selected_options?.wheels?.id === 'forged-20');
await mDialog.getByRole('button', { name: 'Done' }).click();
await mPage.waitForTimeout(500);
check('mobile dialog closes', (await mPage.getByRole('dialog').count()) === 0);
check('mobile sheet stays usable after modal', (await mPage.getByRole('button', { name: 'Customise' }).count()) === 1);
check('mobile console clean', mErrors.length === 0, mErrors.join(' | ').slice(0, 400));
await mobile.close();

await browser.close();
console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
