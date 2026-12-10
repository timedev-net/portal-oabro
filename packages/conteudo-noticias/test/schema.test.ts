import { describe, expect, it } from 'vitest';
import { esquemaNoticia, DOMINIO_MIDIA } from '../src/index.ts';

const valido = {
  titulo: 'OAB/RO inaugura sala de apoio ao advogado em Ji-Paraná',
  resumo:
    'A nova sala oferece computadores, impressão e atendimento da Caixa de Assistência aos advogados que atuam no fórum da comarca.',
  dataPublicacao: '2026-12-15T09:00:00-04:00',
  dataAtualizacao: '2026-12-16T14:30:00-04:00',
  categoria: 'institucional',
  tags: ['sala de apoio', 'ji-paraná'],
  autor: { nome: 'Comunicação OAB/RO' },
  capa: {
    url: `${DOMINIO_MIDIA}/noticias/2026/12/3f1c2a9e-sala-de-apoio.webp`,
    alt: 'Advogados na nova sala de apoio',
    credito: 'Foto: Comunicação OAB/RO',
    largura: 1600,
    altura: 900,
  },
  destaque: true,
  seo: { titulo: 'Sala de apoio em Ji-Paraná', descricao: 'Nova sala no fórum de Ji-Paraná.' },
  painel: { id: '6c0e5f2a-2b8f-4f7e-9a51-0d3c1a7e5b42', versao: 3 },
};

describe('esquemaNoticia', () => {
  it('aceita o exemplo do contrato e converte as datas', () => {
    const r = esquemaNoticia.parse(valido);
    expect(r.dataPublicacao).toBeInstanceOf(Date);
    expect(r.dataPublicacao.toISOString()).toBe('2026-12-15T13:00:00.000Z');
  });

  it('aplica os padrões de campos opcionais', () => {
    const { destaque, seo, tags, dataAtualizacao, painel, ...minimo } = valido;
    const r = esquemaNoticia.parse(minimo);
    expect(r).toMatchObject({ destaque: false, seo: {}, tags: [] });
  });

  it.each([
    ['titulo curto', { titulo: 'Curto' }],
    ['resumo curto', { resumo: 'Pouco texto.' }],
    ['capa fora do domínio de mídia', { capa: { ...valido.capa, url: 'https://exemplo.com/a.webp' } }],
    ['capa sem alt', { capa: { ...valido.capa, alt: '' } }],
    ['capa sem crédito', { capa: { ...valido.capa, credito: '' } }],
    ['seo.titulo acima de 60', { seo: { titulo: 'x'.repeat(61) } }],
    ['seo.descricao acima de 160', { seo: { descricao: 'x'.repeat(161) } }],
    ['mais de 10 tags', { tags: Array.from({ length: 11 }, (_, i) => `tag${i}`) }],
    ['tag com maiúscula', { tags: ['Prerrogativas'] }],
    ['data sem fuso inválida', { dataPublicacao: 'ontem' }],
    ['campo desconhecido', { extra: true }],
  ])('rejeita %s', (_, alteracao) => {
    expect(esquemaNoticia.safeParse({ ...valido, ...alteracao }).success).toBe(false);
  });

  it('exige capa', () => {
    const { capa, ...semCapa } = valido;
    expect(esquemaNoticia.safeParse(semCapa).success).toBe(false);
  });
});
