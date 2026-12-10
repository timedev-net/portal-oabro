import { describe, expect, it } from 'vitest';
import {
  esquemaRedirecionamentos,
  LIMITE_REDIRECIONAMENTOS,
  linhasRedirects,
} from '../src/index.ts';

describe('esquemaRedirecionamentos', () => {
  it('aceita despublicação e troca de endereço', () => {
    const lista = [
      { de: '/noticias/antiga', para: '/noticias/nova' },
      { de: '/noticias/retirada', para: '/noticias' },
    ];
    expect(esquemaRedirecionamentos.parse(lista)).toEqual(lista);
  });

  it('recusa origem fora de /noticias, com barra no fim ou campo extra', () => {
    for (const r of [
      { de: '/sobre', para: '/noticias' },
      { de: '/noticias/a/', para: '/noticias' },
      { de: '/noticias/A', para: '/noticias' },
      { de: '/noticias/a', para: 'https://exemplo.com' },
      { de: '/noticias/a', para: '/noticias', codigo: 302 },
    ])
      expect(esquemaRedirecionamentos.safeParse([r]).success).toBe(false);
  });

  it('recusa origem repetida, laço e cadeia', () => {
    const repetida = [
      { de: '/noticias/a', para: '/noticias' },
      { de: '/noticias/a', para: '/noticias/b' },
    ];
    const laco = [{ de: '/noticias/a', para: '/noticias/a' }];
    const cadeia = [
      { de: '/noticias/a', para: '/noticias/b' },
      { de: '/noticias/b', para: '/noticias/c' },
    ];
    for (const l of [repetida, laco, cadeia])
      expect(esquemaRedirecionamentos.safeParse(l).success).toBe(false);
  });

  it('respeita o limite do _redirects do Pages', () => {
    const lista = Array.from({ length: LIMITE_REDIRECIONAMENTOS + 1 }, (_, i) => ({
      de: `/noticias/n-${i}`,
      para: '/noticias',
    }));
    expect(esquemaRedirecionamentos.safeParse(lista).success).toBe(false);
    expect(esquemaRedirecionamentos.safeParse(lista.slice(1)).success).toBe(true);
  });
});

describe('linhasRedirects', () => {
  it('gera um 301 por linha', () => {
    expect(
      linhasRedirects([
        { de: '/noticias/a', para: '/noticias/b' },
        { de: '/noticias/c', para: '/noticias' },
      ]),
    ).toBe('/noticias/a /noticias/b 301\n/noticias/c /noticias 301\n');
    expect(linhasRedirects([])).toBe('');
  });
});
