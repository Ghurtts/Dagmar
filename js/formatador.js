// =========================================================================
// FORMATADOR DOS REGISTROS: texto em Markdown próprio do site -> HTML seguro
// Uso: const { html, capitulos } = formatarTexto(artigo.textoCompleto, obterTodosArtigos());
// Sintaxe (uma por linha):
//   ## Capítulo (entra no sumário, âncora cap-N)   ### Subtítulo
//   > citação     - item / * item     1. item numerado     --- filete
//   ![legenda](img/x.webp)  figura com moldura (só http(s) ou caminho relativo)
//   | A | B |  +  |---|---|  tabela simples
//   **negrito**  *itálico*  [[Título]]  [[Texto exibido|Título do registro]]
// A entrada é escapada antes de tudo; nenhum HTML do autor passa.
// =========================================================================
function formatarTexto(textoBruto, artigos) {
  const escapar = (t) => t
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const losango = '<svg aria-hidden="true"><use href="#orn-losango"/></svg>';
  const capitulos = [];
  const blocos = [];

  // [[Título]] ou [[Texto exibido|Título do registro]]; o texto já chega escapado
  const processarWikiLinks = (texto) => texto.replace(/\[\[(.+?)\]\]/g, (match, conteudo) => {
    const partes = conteudo.split('|');
    const textoExibido = partes[0].trim();
    const tituloAlvo = (partes[1] || partes[0]).trim().toLowerCase();
    const alvo = (artigos || []).find(a => escapar(a.titulo).toLowerCase() === tituloAlvo);
    if (alvo) {
      return `<a href="artigo.html?id=${alvo.id}" class="wiki-link" data-wiki-id="${alvo.id}">${textoExibido}</a>`;
    }
    // Registro que ainda não existe: texto legível, aviso no title (mouse) e no texto oculto (leitor de tela)
    return `<span class="wiki-link-quebrado" title="Registro ainda não escrito">${textoExibido}<span class="sr"> (registro ainda não escrito)</span></span>`;
  });

  const emLinha = (t) => processarWikiLinks(t
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>'));

  // Só http(s) ou caminho relativo; qualquer outro esquema (javascript:, data:) é recusado
  const urlSegura = (url) => /^https?:\/\//i.test(url) || !/^[a-z][a-z0-9+.\-]*:/i.test(url);

  const celulas = (linha) => linha.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => emLinha(c.trim()));
  const ehSeparadorTabela = (linha) => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(linha || '');

  const linhas = escapar(textoBruto || '').split('\n').map(l => l.trim());

  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i];
    if (linha === '') continue;

    // Listas: linhas seguidas com o mesmo marcador viram uma lista só
    const tipoLista = /^[-*] /.test(linha) ? 'ul' : /^\d+\. /.test(linha) ? 'ol' : null;
    if (tipoLista) {
      const marcador = tipoLista === 'ul' ? /^[-*] / : /^\d+\. /;
      const itens = [];
      while (i < linhas.length && marcador.test(linhas[i])) {
        itens.push(`<li>${emLinha(linhas[i].replace(marcador, ''))}</li>`);
        i++;
      }
      i--;
      blocos.push(`<${tipoLista}>${itens.join('')}</${tipoLista}>`);
      continue;
    }

    // Tabela: cabeçalho + |---| + linhas que começam com |
    if (linha.startsWith('|') && ehSeparadorTabela(linhas[i + 1])) {
      const cabecalho = celulas(linha).map(c => `<th scope="col">${c}</th>`).join('');
      const corpo = [];
      i += 2;
      while (i < linhas.length && linhas[i].startsWith('|')) {
        corpo.push(`<tr>${celulas(linhas[i]).map(c => `<td>${c}</td>`).join('')}</tr>`);
        i++;
      }
      i--;
      blocos.push(`<div class="tabela" role="region" aria-label="Tabela" tabindex="0"><table><thead><tr>${cabecalho}</tr></thead><tbody>${corpo.join('')}</tbody></table></div>`);
      continue;
    }

    // Figura sozinha na linha: ![legenda](url)
    const figura = linha.match(/^!\[([^\]]*)\]\(([^\s)]+)\)$/);
    if (figura && urlSegura(figura[2])) {
      const legenda = figura[1].trim();
      blocos.push(`<figure class="figura"><div class="quadro"><img src="${figura[2]}" alt="${legenda}" loading="lazy">${losango.repeat(4)}</div>${legenda ? `<figcaption>${emLinha(legenda)}</figcaption>` : ''}</figure>`);
      continue;
    }

    if (linha === '---' || linha === '***') {
      blocos.push('<div class="filete" role="separator"><svg aria-hidden="true"><use href="#orn-fecho"/></svg></div>');
      continue;
    }

    const formatada = emLinha(linha);

    if (formatada.startsWith('### ')) {
      blocos.push(`<h3>${formatada.slice(4)}</h3>`);
    } else if (formatada.startsWith('## ')) {
      const tituloCap = formatada.slice(3);
      const idAncora = `cap-${capitulos.length + 1}`;
      capitulos.push({ id: idAncora, titulo: tituloCap.replace(/<[^>]*>/g, '') });
      blocos.push(`<h2 id="${idAncora}">${tituloCap}</h2>`);
    } else if (formatada.startsWith('&gt; ')) {
      blocos.push(`<blockquote>${formatada.slice(5)}</blockquote>`);
    } else {
      blocos.push(`<p>${formatada}</p>`);
    }
  }

  return { html: blocos.join(''), capitulos };
}

// Autoverificação: `node js/formatador.js` (no navegador não roda)
if (typeof module !== 'undefined' && require.main === module) {
  const assert = require('assert');
  const arts = [{ id: 7, titulo: 'Império Drakhin' }];
  const f = (t) => formatarTexto(t, arts).html;

  // Comportamento antigo, idêntico
  assert.strictEqual(f('Olá\n\n\nmundo'), '<p>Olá</p><p>mundo</p>');
  const cap = formatarTexto('## Um **forte**\ntexto\n## Dois', arts);
  assert.strictEqual(cap.html, '<h2 id="cap-1">Um <strong>forte</strong></h2><p>texto</p><h2 id="cap-2">Dois</h2>');
  assert.deepStrictEqual(cap.capitulos, [{ id: 'cap-1', titulo: 'Um forte' }, { id: 'cap-2', titulo: 'Dois' }]);
  assert.strictEqual(f('> rumor *baixo*'), '<blockquote>rumor <em>baixo</em></blockquote>');
  assert.strictEqual(f('o [[império drakhin]] e [[os|Império Drakhin]]'),
    '<p>o <a href="artigo.html?id=7" class="wiki-link" data-wiki-id="7">império drakhin</a> e <a href="artigo.html?id=7" class="wiki-link" data-wiki-id="7">os</a></p>');
  assert.ok(f('[[Nada]]').includes('<span class="wiki-link-quebrado" title="Registro ainda não escrito">Nada<span class="sr"> (registro ainda não escrito)</span></span>'));
  assert.strictEqual(f('<script>x</script>'), '<p>&lt;script&gt;x&lt;/script&gt;</p>');

  // Sintaxe nova
  assert.strictEqual(f('### Sub'), '<h3>Sub</h3>');
  assert.strictEqual(f('- a\n* **b**\n\n1. c\n2. d'), '<ul><li>a</li><li><strong>b</strong></li></ul><ol><li>c</li><li>d</li></ol>');
  assert.strictEqual(f('*só itálico*'), '<p><em>só itálico</em></p>');
  assert.ok(f('---').startsWith('<div class="filete"'));
  const fig = f('![Mapa de *Eshen*](img/x.webp)');
  assert.ok(fig.includes('<img src="img/x.webp" alt="Mapa de *Eshen*"') && fig.includes('<figcaption>Mapa de <em>Eshen</em></figcaption>'));
  assert.ok(f('![a](https://x.org/a.png)').includes('src="https://x.org/a.png"'));
  assert.ok(!f('![a](javascript:alert(1))').includes('<img'));
  assert.ok(!f('![a](JavaScript:alert)').includes('<img'));
  assert.ok(!f('![a](data:image/png;base64,AA)').includes('<img'));
  assert.ok(!f('![a" onerror="x](a.png)').includes('" onerror'));
  const tab = f('| Região | Capital |\n|---|---|\n| Eshen | Braford |\ndepois');
  assert.strictEqual(tab, '<div class="tabela" role="region" aria-label="Tabela" tabindex="0"><table><thead><tr><th scope="col">Região</th><th scope="col">Capital</th></tr></thead><tbody><tr><td>Eshen</td><td>Braford</td></tr></tbody></table></div><p>depois</p>');
  assert.strictEqual(f('| sem separador |'), '<p>| sem separador |</p>');
  console.log('formatador: ok');
}
