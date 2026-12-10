import { z } from 'zod';
/** Limite de redirecionamentos estáticos do `_redirects` do Cloudflare Pages. */
export declare const LIMITE_REDIRECIONAMENTOS = 2000;
/**
 * Um endereço de notícia que saiu do ar (despublicação) ou mudou (troca de slug), e para onde vai.
 * Arquivo `src/content/redirecionamentos.json`, gravado pelo Painel Editorial (spec 108, FR-607).
 */
export declare const esquemaRedirecionamento: z.ZodObject<{
    de: z.ZodString;
    para: z.ZodString;
}, z.core.$strict>;
export type Redirecionamento = z.output<typeof esquemaRedirecionamento>;
/** Lista completa: sem origem repetida, sem laço e sem cadeia (o destino nunca é outra origem). */
export declare const esquemaRedirecionamentos: z.ZodArray<z.ZodObject<{
    de: z.ZodString;
    para: z.ZodString;
}, z.core.$strict>>;
/** Conteúdo do `_redirects` do Pages: um 301 por linha, na ordem da lista. */
export declare function linhasRedirects(lista: readonly Redirecionamento[]): string;
