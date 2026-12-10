import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { esquemaCategoria, esquemaNoticia } from '@oabro/conteudo-noticias';

/**
 * Notícias publicadas pelo Painel Editorial. O nome do arquivo é o slug de `/noticias/<slug>`.
 * O schema vem do pacote compartilhado com a plataforma; a categoria precisa existir em `categorias.json`.
 * Qualquer arquivo inválido faz o build falhar.
 */
const noticias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/noticias' }),
  schema: esquemaNoticia.extend({ categoria: reference('categorias') }),
});

/** Categorias publicadas pelo painel (Administrador editorial). */
const categorias = defineCollection({
  loader: file('./src/content/categorias.json'),
  schema: esquemaCategoria,
});

/** Páginas institucionais em Markdown (gerenciáveis pelo painel numa fase futura). */
const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paginas' }),
  schema: z.strictObject({
    titulo: z.string().min(3).max(80),
    descricao: z.string().min(50).max(160),
    ordem: z.int().default(100),
    noRodape: z.boolean().default(false),
  }),
});

export const collections = { noticias, categorias, paginas };
