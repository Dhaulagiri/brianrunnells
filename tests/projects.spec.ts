import { test, expect } from '@playwright/test';
import { origin, sideProjects } from '../src/data/site';

/* Project sites on subdomains link back to /#projects from other repositories,
   so nothing here would notice if that id went away. This does. */
test('project sites can link back to /#projects, and open in place from it', async ({
  page,
}) => {
  await page.goto('/#projects');
  await expect(page.locator('#projects')).toBeInViewport();

  const domain = new URL(origin).hostname;
  for (const { url } of sideProjects.items.flatMap((item) => item.links)) {
    const link = page.locator(`#projects a[href="${url}"]`);
    if (new URL(url).hostname.endsWith(`.${domain}`)) {
      await expect(link).not.toHaveAttribute('target');
    } else {
      await expect(link).toHaveAttribute('target', '_blank');
    }
  }
});
