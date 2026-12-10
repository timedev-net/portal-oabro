import { z } from 'zod';
import { DOMINIO_MIDIA } from "./midia.js";
/**
 * Frontmatter das notícias publicadas pelo Painel Editorial.
 * Contrato: specs/108-painel-editorial-portal/contracts/frontmatter-noticia.md (monorepo da plataforma).
 * `categoria` é um slug; o site o valida contra a collection `categorias`.
 */
export const esquemaNoticia = z.strictObject({
    titulo: z.string().trim().min(10).max(120),
    resumo: z.string().trim().min(50).max(300),
    dataPublicacao: z.coerce.date(),
    dataAtualizacao: z.coerce.date().optional(),
    categoria: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    tags: z
        .array(z
        .string()
        .trim()
        .min(1)
        .max(40)
        .refine((t) => t === t.toLocaleLowerCase('pt-BR'), 'tags em minúsculas'))
        .max(10)
        .default([]),
    autor: z.strictObject({ nome: z.string().trim().min(1) }),
    capa: z.strictObject({
        url: z.url().startsWith(`${DOMINIO_MIDIA}/`),
        alt: z.string().trim().min(1),
        credito: z.string().trim().min(1),
        largura: z.int().positive(),
        altura: z.int().positive(),
    }),
    destaque: z.boolean().default(false),
    seo: z
        .strictObject({
        titulo: z.string().trim().max(60).optional(),
        descricao: z.string().trim().max(160).optional(),
    })
        .default({}),
    painel: z.strictObject({ id: z.uuid(), versao: z.int().positive() }).optional(),
});
/** Categorias publicadas em `src/content/categorias.json`. */
export const esquemaCategoria = z.strictObject({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    nome: z.string().trim().min(1),
    descricao: z.string().trim().optional(),
});
