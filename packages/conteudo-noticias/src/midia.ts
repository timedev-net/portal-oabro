/** Domínio público do bucket de mídia (Cloudflare R2). */
export const DOMINIO_MIDIA = 'https://midia-portal-oabro.ccdtecnologia.com';

/** Larguras geradas pelas transformações de imagem do Cloudflare. */
export const LARGURAS = [480, 960, 1600] as const;

export const ehMidia = (url: string) => url.startsWith(`${DOMINIO_MIDIA}/`);

/** URL transformada pelo Cloudflare (`/cdn-cgi/image`), com formato moderno negociado pelo navegador. */
export function urlTransformada(url: string, largura: number) {
  const caminho = url.slice(DOMINIO_MIDIA.length + 1);
  return `${DOMINIO_MIDIA}/cdn-cgi/image/width=${largura},format=auto/${caminho}`;
}

export const srcsetMidia = (url: string) => LARGURAS.map((l) => `${urlTransformada(url, l)} ${l}w`).join(', ');

/**
 * Imagens do corpo podem trazer as dimensões no fragmento (`...webp#1600x900`), gravado pelo painel,
 * para evitar deslocamento de layout. Retorna a URL limpa e as dimensões, se houver.
 */
export function separarDimensoes(url: string) {
  const m = /#(\d{1,5})x(\d{1,5})$/.exec(url);
  if (!m) return { url, largura: undefined, altura: undefined };
  return { url: url.slice(0, m.index), largura: Number(m[1]), altura: Number(m[2]) };
}
