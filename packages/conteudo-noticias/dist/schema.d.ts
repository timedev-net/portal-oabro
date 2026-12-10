import { z } from 'zod';
/**
 * Frontmatter das notícias publicadas pelo Painel Editorial.
 * Contrato: specs/108-painel-editorial-portal/contracts/frontmatter-noticia.md (monorepo da plataforma).
 * `categoria` é um slug; o site o valida contra a collection `categorias`.
 */
export declare const esquemaNoticia: z.ZodObject<{
    titulo: z.ZodString;
    resumo: z.ZodString;
    dataPublicacao: z.ZodCoercedDate<unknown>;
    dataAtualizacao: z.ZodOptional<z.ZodCoercedDate<unknown>>;
    categoria: z.ZodString;
    tags: z.ZodDefault<z.ZodArray<z.ZodString>>;
    autor: z.ZodObject<{
        nome: z.ZodString;
    }, z.core.$strict>;
    capa: z.ZodObject<{
        url: z.ZodURL;
        alt: z.ZodString;
        credito: z.ZodString;
        largura: z.ZodInt;
        altura: z.ZodInt;
    }, z.core.$strict>;
    destaque: z.ZodDefault<z.ZodBoolean>;
    seo: z.ZodDefault<z.ZodObject<{
        titulo: z.ZodOptional<z.ZodString>;
        descricao: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>;
    painel: z.ZodOptional<z.ZodObject<{
        id: z.ZodUUID;
        versao: z.ZodInt;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type Noticia = z.output<typeof esquemaNoticia>;
/** Categorias publicadas em `src/content/categorias.json`. */
export declare const esquemaCategoria: z.ZodObject<{
    id: z.ZodString;
    nome: z.ZodString;
    descricao: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
