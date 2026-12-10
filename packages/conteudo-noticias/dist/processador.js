import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkRehype from 'remark-rehype';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import { remarkDiretivasNoticia } from "./plugins/diretivas.js";
import { remarkImagensELinks } from "./plugins/imagens-e-links.js";
const nomeAtributo = (a) => (Array.isArray(a) ? a[0] : a);
const valoresClasse = (lista = []) => lista.filter((a) => Array.isArray(a) && a[0] === 'className').flatMap(([, ...valores]) => valores);
/**
 * O sanitizador usa só a primeira regra de cada atributo; por isso as classes permitidas
 * em `<a>` são unidas numa única regra `className` (as do padrão + a do vídeo).
 */
const atributosLink = [
    ...(defaultSchema.attributes?.a ?? []).filter((a) => nomeAtributo(a) !== 'className'),
    ['className', ...valoresClasse(defaultSchema.attributes?.a), 'video-youtube__link'],
    'dataYoutubeId',
    'rel',
];
/** Allowlist do HTML que o conteúdo das notícias pode gerar. */
export const esquemaSanitizacao = {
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
export const pluginsRemark = [remarkDirective, remarkDiretivasNoticia, remarkImagensELinks];
/** Plugins rehype: sanitização por allowlist, sempre por último. */
export const pluginsRehype = [[rehypeSanitize, esquemaSanitizacao]];
const processador = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(pluginsRemark)
    .use(remarkRehype)
    .use(pluginsRehype)
    .use(rehypeStringify);
/** Markdown da notícia → HTML seguro, idêntico ao que o site publica (usado no preview do painel). */
export function paraHtml(markdown) {
    return String(processador.processSync(markdown)).trim();
}
