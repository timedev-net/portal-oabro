import { h } from 'hastscript';
import { visit, SKIP } from 'unist-util-visit';
import { ehMidia, separarDimensoes, srcsetMidia, urlTransformada } from "../midia.js";
const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;
/** Propriedades de `<img>` responsiva para uma imagem do domínio de mídia. */
export function propriedadesImagem(urlOriginal, alt) {
    const { url, largura, altura } = separarDimensoes(urlOriginal);
    return {
        src: urlTransformada(url, 960),
        srcSet: srcsetMidia(url),
        sizes: '(min-width: 48rem) 46rem, 100vw',
        alt,
        width: largura,
        height: altura,
        loading: 'lazy',
        decoding: 'async',
    };
}
function video(no) {
    const id = no.attributes?.id ?? '';
    if (!ID_YOUTUBE.test(id))
        return false;
    const titulo = no.attributes?.titulo?.trim() || 'vídeo do YouTube';
    no.data = {
        hName: 'figure',
        hProperties: { className: ['video-youtube'] },
        hChildren: [
            h('a', { href: `https://www.youtube.com/watch?v=${id}`, className: ['video-youtube__link'], dataYoutubeId: id }, [
                h('img', {
                    src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
                    alt: '',
                    width: 480,
                    height: 360,
                    loading: 'lazy',
                    decoding: 'async',
                }),
                h('span', { className: ['video-youtube__rotulo'] }, `Assistir ao vídeo: ${titulo}`),
            ]),
        ],
    };
    return true;
}
function galeria(no) {
    const imagens = [];
    visit(no, 'image', (img) => {
        if (ehMidia(img.url))
            imagens.push(img);
    });
    if (imagens.length === 0)
        return false;
    no.data = {
        hName: 'figure',
        hProperties: { className: ['galeria'] },
        hChildren: [
            h('ul', imagens.map((img) => h('li', [
                h('figure', [
                    h('img', propriedadesImagem(img.url, img.alt ?? '')),
                    ...(img.title ? [h('figcaption', img.title)] : []),
                ]),
            ]))),
        ],
    };
    return true;
}
function citacao(no) {
    const autor = no.attributes?.autor?.trim();
    const conteudo = no.children;
    if (!autor) {
        no.data = { hName: 'blockquote' };
        return true;
    }
    no.data = { hName: 'figure', hProperties: { className: ['citacao'] } };
    no.children = [
        { type: 'blockquote', children: conteudo },
        { type: 'paragraph', data: { hName: 'figcaption' }, children: [{ type: 'text', value: autor }] },
    ];
    return true;
}
/** Volta uma diretiva de texto desconhecida (ex.: "plenário:sala") ao texto original. */
function comoTexto(no) {
    return [{ type: 'text', value: `:${no.name}` }, ...no.children];
}
/**
 * Transforma as diretivas `::youtube`, `:::galeria` e `:::citacao` em HTML.
 * Diretivas desconhecidas ou inválidas são removidas (blocos) ou voltam a ser texto (inline).
 */
export function remarkDiretivasNoticia() {
    return (arvore) => {
        visit(arvore, (no, indice, pai) => {
            if (!pai || indice === undefined)
                return;
            if (no.type !== 'containerDirective' && no.type !== 'leafDirective' && no.type !== 'textDirective')
                return;
            const d = no;
            if (d.type === 'textDirective') {
                pai.children.splice(indice, 1, ...comoTexto(d));
                return [SKIP, indice];
            }
            const valido = (d.type === 'leafDirective' && d.name === 'youtube' && video(d)) ||
                (d.type === 'containerDirective' && d.name === 'galeria' && galeria(d)) ||
                (d.type === 'containerDirective' && d.name === 'citacao' && citacao(d));
            if (!valido) {
                pai.children.splice(indice, 1);
                return [SKIP, indice];
            }
            return d.name === 'citacao' ? undefined : SKIP;
        });
    };
}
