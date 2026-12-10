export { esquemaNoticia, esquemaCategoria, type Noticia } from './schema.ts';
export { paraHtml, pluginsRemark, pluginsRehype, esquemaSanitizacao } from './processador.ts';
export { DOMINIO_MIDIA, LARGURAS, ehMidia, urlTransformada, srcsetMidia, separarDimensoes } from './midia.ts';
export { remarkDiretivasNoticia } from './plugins/diretivas.ts';
export { remarkImagensELinks } from './plugins/imagens-e-links.ts';
export {
  esquemaRedirecionamento,
  esquemaRedirecionamentos,
  linhasRedirects,
  LIMITE_REDIRECIONAMENTOS,
  type Redirecionamento,
} from './redirecionamentos.ts';
