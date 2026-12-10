/**
 * Flags de ambiente lidas no build (saída estática).
 *
 * - `INDEXAR=true` libera a indexação. Só vale no branch de produção
 *   (`CF_PAGES_BRANCH=main`); previews nunca são indexados.
 * - Enquanto o domínio for de homologação, `INDEXAR` fica ausente.
 */
const ramo = process.env.CF_PAGES_BRANCH ?? 'local';

export const ehProducao = ramo === 'main';
export const indexar = ehProducao && process.env.INDEXAR === 'true';
