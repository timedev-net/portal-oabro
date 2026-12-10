import { z } from 'zod';

/** Limite de redirecionamentos estáticos do `_redirects` do Cloudflare Pages. */
export const LIMITE_REDIRECIONAMENTOS = 2000;

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
const ENDERECO_NOTICIA = new RegExp(`^/noticias/${SLUG}$`);
const DESTINO = new RegExp(`^/noticias(?:/${SLUG})?$`);

/**
 * Um endereço de notícia que saiu do ar (despublicação) ou mudou (troca de slug), e para onde vai.
 * Arquivo `src/content/redirecionamentos.json`, gravado pelo Painel Editorial (spec 108, FR-607).
 */
export const esquemaRedirecionamento = z.strictObject({
  de: z.string().regex(ENDERECO_NOTICIA),
  para: z.string().regex(DESTINO),
});

export type Redirecionamento = z.output<typeof esquemaRedirecionamento>;

/** Lista completa: sem origem repetida, sem laço e sem cadeia (o destino nunca é outra origem). */
export const esquemaRedirecionamentos = z
  .array(esquemaRedirecionamento)
  .max(LIMITE_REDIRECIONAMENTOS)
  .superRefine((lista, ctx) => {
    const origens = new Set<string>();
    lista.forEach((r, i) => {
      if (origens.has(r.de))
        ctx.addIssue({ code: 'custom', path: [i, 'de'], message: `origem repetida: ${r.de}` });
      origens.add(r.de);
    });
    lista.forEach((r, i) => {
      if (origens.has(r.para))
        ctx.addIssue({
          code: 'custom',
          path: [i, 'para'],
          message: `o destino ${r.para} também é origem (laço ou cadeia)`,
        });
    });
  });

/** Conteúdo do `_redirects` do Pages: um 301 por linha, na ordem da lista. */
export function linhasRedirects(lista: readonly Redirecionamento[]) {
  return lista.map((r) => `${r.de} ${r.para} 301\n`).join('');
}
