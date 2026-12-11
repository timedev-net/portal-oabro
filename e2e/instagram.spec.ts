import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Feed do Instagram na home (spec 116 da Plataforma). A API é simulada; dados fictícios.
const MIDIA = 'https://midia-portal-oabro.ccdtecnologia.com';
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

const post = (n: number, extra: Record<string, unknown> = {}) => ({
  id: `1789000000000000${n}`,
  tipo: 'IMAGE',
  legenda: `Post fictício ${n} da OAB/RO`,
  imagemUrl: `${MIDIA}/instagram/${n}/abc.png`,
  largura: 1080,
  altura: 1080,
  permalink: `https://www.instagram.com/p/POST${n}/`,
  publicadoEm: `2026-12-0${n}T15:00:00.000Z`,
  ...extra,
});

async function feed(page: Page, corpo: unknown, status = 200) {
  await page.route(`${MIDIA}/instagram/**`, (r) => r.fulfill({ contentType: 'image/png', body: PNG }));
  await page.route('**/api/publico/instagram/feed', (r) =>
    status === 0
      ? r.abort('failed')
      : r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(corpo) }),
  );
}

const secao = (page: Page) => page.locator('section[data-feed-instagram]');

test('feed ativo em grade: posts com link para o Instagram e sem violações WCAG', async ({ page }) => {
  await feed(page, {
    ativo: true,
    layout: 'GRADE',
    conta: { username: 'oabrondonia', perfilUrl: 'https://www.instagram.com/oabrondonia/' },
    posts: [post(3), post(2, { tipo: 'VIDEO', legenda: null }), post(1)],
  });
  await page.goto('/');
  await expect(secao(page)).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'No Instagram.' })).toBeVisible();
  const links = secao(page).locator('.instagram__post');
  await expect(links).toHaveCount(3);
  await expect(links.first()).toHaveAttribute('href', 'https://www.instagram.com/p/POST3/');
  await expect(links.first()).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(links.first()).toHaveAttribute('target', '_blank');
  await expect(links.nth(1).locator('img')).toHaveAttribute('alt', 'Publicação da OAB/RO no Instagram');
  await expect(links.nth(1)).toContainText('Vídeo');
  await expect(secao(page).locator('img').first()).toHaveAttribute('loading', 'lazy');
  await expect(page.getByRole('link', { name: /Seguir @oabrondonia no Instagram/ })).toHaveAttribute(
    'href',
    'https://www.instagram.com/oabrondonia/',
  );
  const axe = await new AxeBuilder({ page })
    .include('section[data-feed-instagram]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('carrossel: faixa rolável com foco e nome acessível', async ({ page }) => {
  await feed(page, { ativo: true, layout: 'CARROSSEL', posts: [post(1), post(2), post(3), post(4)] });
  await page.goto('/');
  const lista = secao(page).locator('[data-lista]');
  await expect(lista).toHaveAttribute('tabindex', '0');
  await expect(lista).toHaveAttribute('aria-label', /Publicações recentes no Instagram/);
  await expect(secao(page)).toHaveAttribute('data-layout', 'carrossel');
  const axe = await new AxeBuilder({ page }).include('section[data-feed-instagram]').analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});

for (const [caso, corpo, status] of [
  ['feed desligado', { ativo: false, posts: [] }, 200],
  ['erro da API', { message: 'falha' }, 503],
  ['rede indisponível', null, 0],
  ['imagem fora do domínio de mídia', { ativo: true, layout: 'GRADE', posts: [post(1, { imagemUrl: 'https://scontent.cdninstagram.com/a.jpg' })] }, 200],
] as const) {
  test(`seção continua oculta: ${caso}`, async ({ page }) => {
    await feed(page, corpo, status);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(secao(page)).toBeHidden();
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('legenda é texto, nunca HTML', async ({ page }) => {
  await feed(page, {
    ativo: true,
    layout: 'GRADE',
    posts: [post(1, { legenda: '<img src=x onerror="window.__xss=1"> Texto' })],
  });
  await page.goto('/');
  await expect(secao(page).locator('.instagram__legenda')).toHaveText('<img src=x onerror="window.__xss=1"> Texto');
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  await expect(secao(page).locator('img')).toHaveCount(1);
});
