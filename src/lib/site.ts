import { getCollection, type CollectionEntry } from 'astro:content';
import { DOMINIO_MIDIA, urlTransformada } from '@oabro/conteudo-noticias';

export const NOME_SITE = 'OAB Rondônia';
export const NOME_ORGANIZACAO = 'Ordem dos Advogados do Brasil – Seccional Rondônia';
export const DESCRICAO_SITE =
  'Portal institucional da Ordem dos Advogados do Brasil, Seccional Rondônia: notícias, serviços e informações para a advocacia.';
export const POR_PAGINA = 12;

export type Noticia = CollectionEntry<'noticias'>;

export const MENU = [
  { href: '/noticias', rotulo: 'Notícias' },
  { href: '/a-oab-ro', rotulo: 'A OAB/RO' },
  { href: '/diretoria', rotulo: 'Diretoria' },
  { href: '/comissoes', rotulo: 'Comissões' },
  { href: '/subsecoes', rotulo: 'Subseções' },
  { href: '/servicos', rotulo: 'Serviços' },
  { href: '/contato', rotulo: 'Contato' },
] as const;

export const SLOGAN = ['Impulsiona.', 'Defende.', 'Cuida.'] as const;
export const ASSINATURA = 'Uma Ordem presente. Uma advocacia cada vez mais forte.';

/** Canais de atendimento por WhatsApp da faixa "Ligue direto" (home e rodapé). */
export const LIGUE_DIRETO = [
  { rotulo: 'Celeridade processual', telefone: '(69) 99283-4762' },
  { rotulo: 'Prerrogativas', telefone: '(69) 98419-4540' },
  { rotulo: 'Denunciar racismo', telefone: '(69) 99307-0054' },
  { rotulo: 'Fiscalização', telefone: '(69) 99207-2982' },
].map((c) => ({ ...c, whatsapp: `https://wa.me/55${c.telefone.replace(/\D/g, '')}` }));

/** Endereço da sede, exibido no rodapé com link para o mapa. */
export const ENDERECO = {
  logradouro: 'Rua Paulo Leal, 1300',
  bairro: 'N. Senhora das Graças',
  cidade: 'Porto Velho/RO',
  cep: '76.804-128',
};
export const URL_MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  'OAB Rondônia, Rua Paulo Leal, 1300, Nossa Senhora das Graças, Porto Velho - RO, 76804-128',
)}`;

/** Atalhos de serviços da home. Os ícones ficam em public/icones. */
export const SERVICOS_DESTAQUE = [
  {
    titulo: 'Inscrição e cadastro',
    texto: 'Inscrição na Ordem, estágio, atualização cadastral e carteira profissional.',
    href: '/servicos',
    icone: '/icones/inscricao.svg',
  },
  {
    titulo: 'Prerrogativas',
    texto: 'Apoio imediato à advocacia quando as prerrogativas profissionais forem violadas.',
    href: '/servicos',
    icone: '/icones/prerrogativas.svg',
  },
  {
    titulo: 'Certidões e documentos',
    texto: 'Certidões, declarações e documentos emitidos pela Seccional.',
    href: '/servicos',
    icone: '/icones/certidoes.svg',
  },
  {
    titulo: 'Ouvidoria',
    texto: 'Sugestões, reclamações e elogios sobre os serviços da OAB/RO.',
    href: '/ouvidoria',
    icone: '/icones/ouvidoria.svg',
  },
] as const;

const FUSO = 'America/Porto_Velho';
const formatoData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: FUSO });
export const formatarData = (d: Date) => formatoData.format(d);

/** Notícias da mais recente para a mais antiga. */
export async function noticiasOrdenadas(filtro?: (n: Noticia) => boolean) {
  const todas = await getCollection('noticias', filtro);
  return todas.sort((a, b) => b.data.dataPublicacao.valueOf() - a.data.dataPublicacao.valueOf());
}

/** Slug de URL para uma tag ("sala de apoio" → "sala-de-apoio"). */
export const slugTag = (tag: string) =>
  tag
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Fatia de uma listagem paginada; `pagina` começa em 1. */
/**
 * Nome da transição entre páginas que liga a imagem do cartão à capa da notícia. Precisa ser um
 * identificador CSS válido e único na página: o navegador cancela a transição se dois elementos
 * visíveis tiverem o mesmo nome.
 */
export const nomeTransicaoCapa = (id: string) => `capa-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

export function paginar<T>(itens: T[], pagina: number) {
  const total = Math.max(1, Math.ceil(itens.length / POR_PAGINA));
  return { itens: itens.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA), pagina, total };
}

/** Caminhos estáticos das páginas 2..n de uma listagem. */
export const paginasExtras = (quantidade: number) =>
  Array.from({ length: Math.max(0, Math.ceil(quantidade / POR_PAGINA) - 1) }, (_, i) => i + 2);

/** Imagem 1200×630 para Open Graph e Twitter Cards. */
export function imagemSocial(url: string) {
  if (!url.startsWith(`${DOMINIO_MIDIA}/`)) return url;
  return url.replace(`${DOMINIO_MIDIA}/`, `${DOMINIO_MIDIA}/cdn-cgi/image/width=1200,height=630,fit=cover,format=jpeg/`);
}

export { urlTransformada };

/**
 * Endereço da API da Plataforma OAB-RO, lido no build (`PUBLIC_API_PLATAFORMA`). Usado pelo feed do
 * Instagram, que a página busca depois de carregar. Enquanto o portal for de homologação, o padrão é
 * o backend de HMG.
 */
export const API_PLATAFORMA = (
  import.meta.env.PUBLIC_API_PLATAFORMA || 'https://api-hmg-oabro.ccdtecnologia.com'
).replace(/\/+$/, '');

/**
 * Endereço da Plataforma OAB-RO (área do advogado), lido no build (`PUBLIC_URL_PLATAFORMA`). Enquanto o
 * portal for de homologação, o padrão é o ambiente de HMG.
 */
export const URL_PLATAFORMA = `${(
  import.meta.env.PUBLIC_URL_PLATAFORMA || 'https://hmg-oabro.ccdtecnologia.com'
).replace(/\/+$/, '')}/`;
