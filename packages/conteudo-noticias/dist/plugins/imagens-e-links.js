import { visit, SKIP } from 'unist-util-visit';
import { ehMidia } from "../midia.js";
import { propriedadesImagem } from "./diretivas.js";
/** Hosts considerados internos para links (sem `rel` extra). */
const HOSTS_INTERNOS = new Set(['portal-oabro.ccdtecnologia.com', 'www.oab-ro.org.br', 'oab-ro.org.br']);
function hostDe(url) {
    try {
        return new URL(url).hostname;
    }
    catch {
        return '';
    }
}
/**
 * Imagens: só do domínio de mídia, com srcset, dimensões e lazy-loading.
 * Links externos: `rel="noopener noreferrer"`.
 */
export function remarkImagensELinks() {
    return (arvore) => {
        visit(arvore, 'image', (img, indice, pai) => {
            if (!pai || indice === undefined)
                return;
            if (!ehMidia(img.url)) {
                pai.children.splice(indice, 1);
                return [SKIP, indice];
            }
            const props = propriedadesImagem(img.url, img.alt ?? '');
            img.url = props.src;
            img.data = { ...img.data, hProperties: props };
            return undefined;
        });
        visit(arvore, 'link', (link) => {
            if (!/^https?:\/\//i.test(link.url))
                return;
            if (!HOSTS_INTERNOS.has(hostDe(link.url))) {
                link.data = { ...link.data, hProperties: { rel: ['noopener', 'noreferrer'] } };
            }
        });
    };
}
