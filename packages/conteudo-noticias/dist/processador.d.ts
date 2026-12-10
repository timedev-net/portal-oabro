import { type PluggableList } from 'unified';
import { type Options as Esquema } from 'rehype-sanitize';
/** Allowlist do HTML que o conteúdo das notícias pode gerar. */
export declare const esquemaSanitizacao: Esquema;
/**
 * Plugins remark usados pelo site (Astro já inclui o parser e o GFM) e pelo painel.
 * A ordem importa: diretivas antes das imagens.
 */
export declare const pluginsRemark: PluggableList;
/** Plugins rehype: sanitização por allowlist, sempre por último. */
export declare const pluginsRehype: PluggableList;
/** Markdown da notícia → HTML seguro, idêntico ao que o site publica (usado no preview do painel). */
export declare function paraHtml(markdown: string): string;
