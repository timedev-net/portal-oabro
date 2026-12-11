import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SITE = 'https://portal-oabro.ccdtecnologia.com';

const ROTAS = [
  '/',
  '/noticias',
  '/noticias/categoria/institucional',
  '/noticias/tag/portal',
  '/noticias/portal-da-oab-ro-em-construcao',
  '/noticias/exemplo-agenda-de-eventos',
  '/a-oab-ro',
  '/contato',
  '/busca',
];

for (const rota of ROTAS) {
  test(`${rota}: um H1, canonical limpo, lang e sem violações WCAG 2.1 AA`, async ({ page }) => {
    const resposta = await page.goto(rota);
    expect(resposta?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.locator('h1')).toHaveCount(1);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe(`${SITE}${rota === '/' ? '/' : rota}`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .exclude('#busca') // componente de terceiros (Pagefind), avaliado à parte
      .analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test('notícia tem NewsArticle, Open Graph 1200x630 e créditos da capa', async ({ page }) => {
  await page.goto('/noticias/portal-da-oab-ro-em-construcao');
  const blocos = await page.locator('script[type="application/ld+json"]').allTextContents();
  const tipos = blocos.map((b) => JSON.parse(b)['@type']);
  expect(tipos).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'NewsArticle', 'BreadcrumbList']));
  const artigo = blocos.map((b) => JSON.parse(b)).find((d) => d['@type'] === 'NewsArticle');
  expect(artigo.headline).toContain('Novo portal');
  expect(artigo.datePublished).toBe('2026-12-09T13:00:00.000Z');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /width=1200,height=630/);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await expect(page.locator('figure figcaption').first()).toHaveText('Arte: exemplo provisório');
  await expect(page.locator('.artigo .citacao figcaption')).toHaveText('Equipe do projeto');
});

test('vídeo do YouTube só vira iframe sem cookies após o clique', async ({ page }) => {
  await page.goto('/noticias/exemplo-agenda-de-eventos');
  await expect(page.locator('.artigo iframe')).toHaveCount(0);
  await page.route('https://www.youtube-nocookie.com/**', (r) => r.fulfill({ body: 'ok' }));
  await page.locator('a.video-youtube__link').click();
  await expect(page.locator('.artigo iframe')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/AbCdEfGhIj0?autoplay=1',
  );
});

test('categoria e tag listam as notícias certas', async ({ page }) => {
  await page.goto('/noticias/categoria/eventos');
  await expect(page.locator('.grade-noticias li')).toHaveCount(1);
  await page.goto('/noticias/tag/portal');
  await expect(page.locator('.grade-noticias li')).toHaveCount(2);
});

test('busca encontra notícias pelo Pagefind e aceita ?q=', async ({ page }) => {
  await page.goto('/busca?q=prerrogativas');
  await expect(page.locator('.pagefind-ui__result').first()).toBeVisible();
});

test('rota inexistente mostra a página 404 com busca', async ({ page }) => {
  const resposta = await page.goto('/nao-existe');
  expect(resposta?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Página não encontrada');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('menu recolhível no celular abre, fecha com Esc e devolve o foco', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'só no celular');
  await page.goto('/');
  const botao = page.getByRole('button', { name: 'Menu' });
  await expect(page.locator('#menu-principal')).toBeHidden();
  await botao.click();
  await expect(botao).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'Notícias', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(botao).toHaveAttribute('aria-expanded', 'false');
  await expect(botao).toBeFocused();
});

test('acesso à área do advogado fica visível no cabeçalho, inclusive no celular', async ({ page }) => {
  await page.goto('/');
  const acesso = page.getByRole('banner').getByRole('link', { name: 'Área do Advogado' });
  await expect(acesso).toBeVisible();
  await expect(acesso).toHaveAttribute('href', /^https:\/\/[^/]+\/$/);
});

test('carrossel de destaques: até 5 slides, navegação pelos botões e pausa', async ({ page }) => {
  await page.goto('/');
  const carrossel = page.getByRole('region', { name: 'Notícias em destaque' });
  const slides = carrossel.locator('[aria-roledescription="slide"]');
  expect(await slides.count()).toBeGreaterThan(1);
  expect(await slides.count()).toBeLessThanOrEqual(5);

  const ponto = (n: number) => carrossel.getByRole('button', { name: new RegExp(`^Ir para a notícia ${n} de`) });
  await expect(ponto(1)).toHaveAttribute('aria-current', 'true');
  await carrossel.getByRole('button', { name: 'Próxima notícia' }).click();
  await expect(ponto(2)).toHaveAttribute('aria-current', 'true');
  await expect(slides.nth(0)).toHaveJSProperty('inert', true);

  const pausa = carrossel.getByRole('button', { name: /rolagem automática/ });
  await expect(pausa).toHaveAttribute('aria-pressed', 'false');
  await pausa.click();
  await expect(pausa).toHaveAttribute('aria-pressed', 'true');
  await expect(pausa).toHaveAccessibleName('Retomar rolagem automática');
});

test('carrossel não roda sozinho com movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const carrossel = page.getByRole('region', { name: 'Notícias em destaque' });
  await expect(carrossel.getByRole('button', { name: /rolagem automática/ })).toHaveAttribute('aria-pressed', 'true');
});

for (const largura of [320, 360, 390, 768, 1024, 1280, 1440]) {
  test(`cabeçalho com Área do Advogado cabe numa linha em ${largura}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'larguras definidas no perfil desktop');
    await page.setViewportSize({ width: largura, height: 800 });
    await page.goto('/');
    const altura = await page.locator('.cabecalho__barra').evaluate((e) => e.getBoundingClientRect().height);
    expect(altura).toBeLessThanOrEqual(100);
  });
}

test('robots.txt bloqueia tudo enquanto o domínio é de homologação', async ({ request }) => {
  const r = await request.get('/robots.txt');
  expect(await r.text()).toContain('Disallow: /');
});
