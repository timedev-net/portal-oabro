import { noticiasOrdenadas, slugTag, type Noticia } from './site';

/** Tags em uso, agrupadas pelo slug de URL, com as notícias de cada uma. */
export async function tagsEmUso() {
  const noticias = await noticiasOrdenadas();
  const grupos = new Map<string, { nome: string; noticias: Noticia[] }>();
  for (const n of noticias) {
    for (const tag of n.data.tags) {
      const slug = slugTag(tag);
      const grupo = grupos.get(slug) ?? { nome: tag, noticias: [] };
      grupo.noticias.push(n);
      grupos.set(slug, grupo);
    }
  }
  return grupos;
}
