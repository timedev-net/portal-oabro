import type { Root } from 'mdast';
/**
 * Imagens: só do domínio de mídia, com srcset, dimensões e lazy-loading.
 * Links externos: `rel="noopener noreferrer"`.
 */
export declare function remarkImagensELinks(): (arvore: Root) => void;
