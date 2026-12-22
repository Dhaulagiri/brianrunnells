/** Screenshots: node prototypes/shoot.mjs <out-dir>, with the repo served on :4398 */
import { chromium } from '@playwright/test';
const out = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome' });
for (const name of ['both-halves', 'backwards', 'the-decision'])
  for (const [size, width, height] of [
    ['d', 1440, 900],
    ['m', 375, 812],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(
      `http://localhost:4398/prototypes/${name}.html?clean&no-gaps`,
    );
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${name}-${size}.png` });
    await page.evaluate(() =>
      document.querySelectorAll('img').forEach((i) => (i.loading = 'eager')),
    );
    await page.waitForTimeout(300);
    await page.screenshot({
      path: `${out}/${name}-${size}-full.png`,
      fullPage: true,
    });
    await page.close();
  }
await browser.close();
