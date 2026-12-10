import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Contrato do frontmatter das notícias publicadas pelo Painel Editorial da
 * plataforma OAB-RO. O nome do arquivo (sem extensão) é o slug da URL
 * `/noticias/<slug>`. Qualquer arquivo inválido faz o build falhar.
 *
 * Versão base (Etapa 0). O contrato completo é fechado na Etapa 1.
 */
const noticias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/noticias' }),
  schema: z
    .object({
      titulo: z.string().min(10).max(120),
      resumo: z.string().min(50).max(300),
      dataPublicacao: z.coerce.date(),
      dataAtualizacao: z.coerce.date().optional(),
      categoria: z.string().min(1),
      tags: z.array(z.string().min(1)).default([]),
      autor: z.string().min(1),
      capa: z
        .object({
          url: z.url(),
          alt: z.string().min(1),
          credito: z.string().min(1),
          largura: z.number().int().positive(),
          altura: z.number().int().positive(),
        })
        .optional(),
      destaque: z.boolean().default(false),
      seo: z
        .object({
          titulo: z.string().max(60).optional(),
          descricao: z.string().max(160).optional(),
        })
        .default({}),
      idPainel: z.string().optional(),
    })
    .strict(),
});

export const collections = { noticias };
