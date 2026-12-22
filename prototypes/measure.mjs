/**
 * Measures each prototype against the current homepage.
 *
 *   python3 -m http.server 4398          (repo root)
 *   pnpm astro preview --port 4399       (after pnpm build)
 *   node prototypes/measure.mjs
 *
 * This checks where things are, not whether they persuade anyone. That needs
 * the reader test in README.md.
 */
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const proto = (name) =>
  `http://localhost:4398/prototypes/${name}.html?clean&no-gaps`;
const targets = {
  current: 'http://localhost:4399/',
  'A both halves': proto('both-halves'),
  'B backwards': proto('backwards'),
  'C the decision': proto('the-decision'),
};
const facts = {
  name: /Brian\s*Runnells/,
  employer: /HashiCorp/,
  scope: /nearly 40/i,
  'writes code': /884 commits|write code|commits are mine|pull requests/i,
  'proof: 100+ users': /100\+|More than 100/i,
  'case study link': /Helios case study/i,
  'contact link': /Get in touch|LinkedIn/i,
};
const browser = await chromium.launch({ channel: 'chrome' });

const locate = (page, sources) =>
  page.evaluate(
    (entries) => {
      const result = {};
      for (const [label, source] of entries) {
        const pattern = new RegExp(source, 'i');
        const tops = [
          ...document.querySelectorAll('h1,h2,h3,p,li,a,dt,dd,b,strong'),
        ]
          .filter((el) =>
            pattern.test(
              el.textContent + (el.getAttribute('aria-label') ?? ''),
            ),
          )
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.height > 0)
          .map((r) => r.bottom + scrollY);
        result[label] = tops.length ? Math.round(Math.min(...tops)) : null;
      }
      return result;
    },
    Object.entries(sources).map(([k, v]) => [k, v.source]),
  );

for (const [name, url] of Object.entries(targets)) {
  console.log(`\n## ${name}`);
  for (const [width, height] of [
    [375, 812],
    [1440, 900],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    let bytes = 0;
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
    await page.goto(url, { waitUntil: 'networkidle' });
    const positions = await locate(page, facts);
    const screens = Object.fromEntries(
      Object.entries(positions).map(([k, y]) => [
        k,
        y === null
          ? 'absent'
          : y <= height
            ? 'first screen'
            : `${(y / height).toFixed(1)} screens`,
      ]),
    );
    const info = await page.evaluate(() => ({
      pageScreens: +(
        document.documentElement.scrollHeight / innerHeight
      ).toFixed(1),
      words: document.body.innerText.split(/\s+/).length,
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    console.log(
      width,
      JSON.stringify(
        {
          ...screens,
          ...info,
          kB: Math.round(bytes / 1024),
          axe: axe.violations.map(
            (v) => `${v.id} x${v.nodes.length}: ${v.nodes[0].target}`,
          ),
        },
        null,
        1,
      ),
    );
    await context.close();
  }
  if (name === 'current') continue;
  // Narrow, no script, and the "no moon, no jokes" version.
  const context = await browser.newContext({
    viewport: { width: 320, height: 640 },
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto(url);
  const plain = await browser.newPage({
    viewport: { width: 375, height: 812 },
  });
  await plain.goto(url + '&plain');
  const before = Object.values(await locate(plain, facts)).filter(
    (y) => y === null,
  ).length;
  console.log(
    '320px without script overflows:',
    await page.evaluate(() => document.documentElement.scrollWidth > 320),
    '| facts missing without whimsy:',
    before,
  );
  await context.close();
}
await browser.close();
