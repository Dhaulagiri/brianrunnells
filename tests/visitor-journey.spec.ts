import { test, expect } from '@playwright/test';

test('visitors can discover current work and a contact destination immediately', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.intro-summary')).toContainText(
    'HashiCorp, now part of IBM',
  );
  // Both halves of the job, and the evidence for them, before any scrolling.
  for (const half of await page.locator('.intro-half').all())
    await expect(half).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.intro-half')).toHaveCount(2);
  const caseStudy = page.getByRole('link', {
    name: 'Read the Helios case study',
  });
  await expect(caseStudy).toBeInViewport();
  await caseStudy.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/work\/helios\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'HashiCorp already had a design system. I argued for starting over.',
  );
  await page.goBack();
  const jump = page.getByRole('link', { name: 'Jump to today' });
  await jump.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#era-4$/);
  await expect(page.locator('#era-4')).toBeInViewport();
  await expect(page.locator('#era-4')).toContainText('accessibility');
  const contact = page
    .locator('.nx-footer')
    .getByRole('link', { name: 'LinkedIn' });
  await expect(contact).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/brianrunnells',
  );
  await expect(page.locator('.nx-headline')).toContainText(
    'The next full moon is around',
  );
});
