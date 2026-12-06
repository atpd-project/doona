import {expect, mockBackend, test} from './fixtures';

test('overview Datapath card opens honk eBPF diagnostics summary', async ({page}) => {
  await mockBackend(page);
  await page.goto('/#/overview');

  const link = page.getByRole('link', {name: 'eBPF diagnostics', exact: true});
  await expect(link).toHaveAttribute('href', '#/datapath');
  await link.click();

  await expect(page).toHaveURL(/#\/datapath$/);
  await expect(page.getByRole('region', {name: 'Health', exact: true})).toBeVisible();
  await expect(page.getByRole('region', {name: 'Flags & degradations', exact: true})).toBeVisible();
  await expect(page.getByRole('region', {name: 'Maps', exact: true})).toContainText('CONN_STATE_MAP');
  await expect(page.getByRole('region', {name: 'Kernel counters', exact: true})).toContainText('UDP conn overflow');
  await expect(page.getByRole('region', {name: 'Recent events', exact: true})).toContainText('Healthy');
});

test('deep inspection lists kernel programs and metadata maps, and copies JSON', async ({page, context}) => {
  const {requests} = await mockBackend(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#/datapath');

  await page.getByRole('button', {name: 'Inspect maps', exact: true}).click();
  await expect
    .poll(() =>
      requests.some(request => {
        const url = new URL(request.url());
        return url.pathname === '/api/v1/x-honk/datapath/diagnostics' && url.searchParams.get('detail') === 'deep';
      })
    )
    .toBe(true);

  await expect(page.getByRole('grid', {name: 'Programs', exact: true})).toContainText('dae_lan_ingress');
  await expect(page.getByRole('grid', {name: 'Maps', exact: true})).toContainText('Metadata');

  await page.getByRole('button', {name: 'Copy JSON', exact: true}).click();
  await expect(page.locator('.rp-toast.positive')).toContainText('Record copied');
  const copied = JSON.parse(await page.evaluate(() => navigator.clipboard.readText())) as {detail: string; programs: unknown[]};
  expect(copied.detail).toBe('deep');
  expect(copied.programs.length).toBeGreaterThan(0);

  await page.getByRole('button', {name: 'Summary mode', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Inspect maps', exact: true})).toBeVisible();
});

test('faults fixture surfaces admission pressure and error badge', async ({page}) => {
  await mockBackend(page, {faults: true});
  await page.goto('/#/datapath');

  await expect(page.locator('.rp-page')).toContainText('Admission pressured');
});

test('non-honk backend hides Overview diagnostics link and disables datapath page', async ({page}) => {
  const {api, capabilities, handlers} = await mockBackend(page);
  const version = await api.version();
  capabilities.extensions = {};
  handlers['GET capabilities'] = async () => capabilities;
  handlers['GET version'] = async () => ({...version, engine: {...version.engine, name: 'dae'}});

  await page.goto('/#/overview');
  await expect(page.getByRole('region', {name: 'Datapath', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'eBPF diagnostics', exact: true})).toHaveCount(0);

  await page.goto('/#/datapath');
  await expect(page.locator('.rp-nav[href="#/datapath"]')).toHaveAttribute('data-unavailable', 'true');
  await expect(page.locator('.rp-content')).toContainText('Unavailable');
});
