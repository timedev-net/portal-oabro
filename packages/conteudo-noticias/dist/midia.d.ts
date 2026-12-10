/** Domínio público do bucket de mídia (Cloudflare R2). */
export declare const DOMINIO_MIDIA = "https://midia-portal-oabro.ccdtecnologia.com";
/** Larguras geradas pelas transformações de imagem do Cloudflare. */
export declare const LARGURAS: readonly [480, 960, 1600];
export declare const ehMidia: (url: string) => boolean;
/** URL transformada pelo Cloudflare (`/cdn-cgi/image`), com formato moderno negociado pelo navegador. */
export declare function urlTransformada(url: string, largura: number): string;
export declare const srcsetMidia: (url: string) => string;
/**
 * Imagens do corpo podem trazer as dimensões no fragmento (`...webp#1600x900`), gravado pelo painel,
 * para evitar deslocamento de layout. Retorna a URL limpa e as dimensões, se houver.
 */
export declare function separarDimensoes(url: string): {
    url: string;
    largura: undefined;
    altura: undefined;
} | {
    url: string;
    largura: number;
    altura: number;
};
