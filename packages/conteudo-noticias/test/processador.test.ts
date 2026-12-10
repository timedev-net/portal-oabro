import { describe, expect, it } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkStringify from 'remark-stringify';
import { paraHtml, DOMINIO_MIDIA } from '../src/index.ts';

const img = (nome: string) => `${DOMINIO_MIDIA}/noticias/2026/12/${nome}`;

/** Markdown → mdast → Markdown, como o painel fará ao salvar. */
const idaEVolta = (md: string) =>
  String(unified().use(remarkParse).use(remarkGfm).use(remarkDirective).use(remarkStringify).processSync(md));

describe('ida e volta do Markdown', () => {
  it.each([
    ['título H2', '## Seção'],
    ['negrito e itálico', '**forte** e *ênfase*'],
    ['link', '[OAB/RO](https://www.oab-ro.org.br)'],
    ['lista', '* um\n* dois'],
    ['lista numerada', '1. um\n2. dois'],
    ['citação', '> citação simples'],
    ['separador', '***'],
    ['tabela', '| a | b |\n| - | - |\n| 1 | 2 |'],
    ['imagem', `![Fachada](${img('a.webp')} "Foto: Comunicação")`],
    ['youtube', '::youtube{id="AbCdEfGhIj0" titulo="Vídeo"}'],
    ['galeria', `:::galeria\n![A](${img('a.webp')} "Crédito A")\n![B](${img('b.webp')} "Crédito B")\n:::`],
    ['citação com autor', ':::citacao{autor="Presidente da OAB/RO"}\nTexto da citação.\n:::'],
  ])('%s é estável', (_, md) => {
    const uma = idaEVolta(md);
    expect(idaEVolta(uma)).toBe(uma);
    expect(paraHtml(uma)).toBe(paraHtml(md));
  });
});

describe('paraHtml', () => {
  it('renderiza o vídeo como link com miniatura, sem iframe', () => {
    const html = paraHtml('::youtube{id="AbCdEfGhIj0" titulo="Inauguração"}');
    expect(html).toContain('class="video-youtube"');
    expect(html).toContain('class="video-youtube__link"');
    expect(html).toContain('class="video-youtube__rotulo"');
    expect(html).toContain('href="https://www.youtube.com/watch?v=AbCdEfGhIj0"');
    expect(html).toContain('data-youtube-id="AbCdEfGhIj0"');
    expect(html).toContain('https://i.ytimg.com/vi/AbCdEfGhIj0/hqdefault.jpg');
    expect(html).not.toContain('<iframe');
  });

  it('descarta vídeo com ID inválido', () => {
    expect(paraHtml('::youtube{id="javascript:alert(1)"}')).toBe('');
  });

  it('renderiza a galeria com figuras e créditos', () => {
    const html = paraHtml(`:::galeria\n![A](${img('a.webp')} "Crédito A")\n![B](${img('b.webp')} "Crédito B")\n:::`);
    expect(html).toContain('<figure class="galeria">');
    expect(html.match(/<li>/g)).toHaveLength(2);
    expect(html).toContain('<figcaption>Crédito A</figcaption>');
    expect(html).toContain('alt="A"');
  });

  it('renderiza a citação com autor', () => {
    const html = paraHtml(':::citacao{autor="Presidente da OAB/RO"}\nTexto da citação.\n:::');
    expect(html.replace(/>\s+</g, '><')).toBe(
      '<figure class="citacao"><blockquote><p>Texto da citação.</p></blockquote><figcaption>Presidente da OAB/RO</figcaption></figure>',
    );
  });

  it('gera srcset e dimensões para imagens do domínio de mídia', () => {
    const html = paraHtml(`![Fachada](${img('a.webp')}#1600x900)`);
    expect(html).toContain('width="1600"');
    expect(html).toContain('height="900"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain(`${DOMINIO_MIDIA}/cdn-cgi/image/width=960,format=auto/noticias/2026/12/a.webp 960w`);
    expect(html).not.toContain('#1600x900');
  });

  it('remove imagens de outros domínios', () => {
    expect(paraHtml('![x](https://exemplo.com/a.png)')).not.toContain('<img');
  });

  it('remove HTML bruto e esquemas perigosos', () => {
    const html = paraHtml('<script>alert(1)</script>\n\n[clique](javascript:alert(1)) <img src=x onerror=alert(1)>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('onerror');
  });

  it('mantém dois-pontos em texto comum (diretivas de texto desconhecidas)', () => {
    expect(paraHtml('Sessão às 10:30 no plenário:sala 2.')).toBe('<p>Sessão às 10:30 no plenário:sala 2.</p>');
  });

  it('renderiza tabelas GFM', () => {
    expect(paraHtml('| a | b |\n| - | - |\n| 1 | 2 |')).toContain('<table>');
  });

  it('marca links externos com rel seguro', () => {
    expect(paraHtml('[site](https://exemplo.com)')).toContain('rel="noopener noreferrer"');
  });
});
