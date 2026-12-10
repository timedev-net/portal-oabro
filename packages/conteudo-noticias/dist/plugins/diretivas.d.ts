import type { Root } from 'mdast';
/** Propriedades de `<img>` responsiva para uma imagem do domínio de mídia. */
export declare function propriedadesImagem(urlOriginal: string, alt: string): {
    src: string;
    srcSet: string;
    sizes: string;
    alt: string;
    width: number | undefined;
    height: number | undefined;
    loading: string;
    decoding: string;
};
/**
 * Transforma as diretivas `::youtube`, `:::galeria` e `:::citacao` em HTML.
 * Diretivas desconhecidas ou inválidas são removidas (blocos) ou voltam a ser texto (inline).
 */
export declare function remarkDiretivasNoticia(): (arvore: Root) => void;
