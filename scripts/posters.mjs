import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--ignore-gpu-blocklist', '--hide-scrollbars', '--force-color-profile=srgb'],
});

async function capture(query, outFile) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`http://127.0.0.1:5173/${query}`, { waitUntil: 'domcontentloaded' });
  await page.locator('text=Preparing your 3D studio').waitFor({ state: 'detached', timeout: 40000 }).catch(() => {});
  await page.waitForTimeout(2500);
  await page.addStyleTag({
    content: '.app-shell > *:not(div.z-10) { display: none !important; }',
  });
  await page.waitForTimeout(300);
  const png = await page.screenshot({ type: 'png' });

  const webpBase64 = await page.evaluate(async (dataUrl) => {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.84).split(',')[1];
  }, `data:image/png;base64,${png.toString('base64')}`);

  const target = path.resolve('public', outFile);
  fs.writeFileSync(target, Buffer.from(webpBase64, 'base64'));
  console.log('poster', outFile, Math.round(fs.statSync(target).size / 1024) + 'KB');
  await context.close();
}

await capture('?view=hero&paint=matte-slate&wheels=forged-20&light=dark-studio', 'poster.webp');
await capture('?view=hero&paint=pearl-white&wheels=forged-20&light=daylight', 'poster-day.webp');
await browser.close();
