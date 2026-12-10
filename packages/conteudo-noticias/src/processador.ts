import { unified, type PluggableList } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkRehype from 'remark-rehype';
import rehypeSanitize, { defaultSchema, type Options as Esquema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import { remarkDiretivasNoticia } from './plugins/diretivas.ts';
import { remarkImagensELinks } from './plugins/imagens-e-links.ts';

type Atributo = NonNullable<Esquema['attributes']>[string][number];
const nomeAtributo = (a: Atributo) => (Array.isArray(a) ? a[0] : a);
const valoresClasse = (lista: Atributo[] = []) =>
  lista.filter((a): a is [string, ...(string | number | boolean | RegExp | null | undefined)[]] =>
    Array.isArray(a) && a[0] === 'className',
  ).flatMap(([, ...valores]) => valores);

/**
 * O sanitizador usa só a primeira regra de cada atributo; por isso as classes permitidas
 * em `<a>` são unidas numa única regra `className` (as do padrão + a do vídeo).
 */
const atributosLink: Atributo[] = [
  ...(defaultSchema.attributes?.a ?? []).filter((a) => nomeAtributo(a) !== 'className'),
  ['className', ...valoresClasse(defaultSchema.attributes?.a), 'video-youtube__link'],
  'dataYoutubeId',
  'rel',
];

/** Allowlist do HTML que o conteúdo das notícias pode gerar. */
export const esquemaSanitizacao: Esquema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), 'figure', 'figcaption'],
  attributes: {
    ...defaultSchema.attributes,
    figure: [['className', 'galeria', 'citacao', 'video-youtube']],
    span: [['className', 'video-youtube__rotulo']],
    a: atributosLink,
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      'width',
      'height',
      'loading',
      'decoding',
      'srcSet',
      'sizes',
    ],
  },
  protocols: { ...defaultSchema.protocols, src: ['https'] },
};

/**
 * Plugins remark usados pelo site (Astro já inclui o parser e o GFM) e pelo painel.
 * A ordem importa: diretivas antes das imagens.
 */
export const pluginsRemark: PluggableList = [remarkDirective, remarkDiretivasNoticia, remarkImagensELinks];

/** Plugins rehype: sanitização por allowlist, sempre por último. */
export const pluginsRehype: PluggableList = [[rehypeSanitize, esquemaSanitizacao]];

const processador = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(pluginsRemark)
  .use(remarkRehype)
  .use(pluginsRehype)
  .use(rehypeStringify);

/** Markdown da notícia → HTML seguro, idêntico ao que o site publica (usado no preview do painel). */
export function paraHtml(markdown: string) {
  return String(processador.processSync(markdown)).trim();
}
