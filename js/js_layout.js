// =========================================================================
// LAYOUT GLOBAL — CABEÇALHO, CALENDÁRIO DE DAGMAR, BUSCA & RODAPÉ
// =========================================================================

const REGIOES_DAGMAR = [
  "Dagmar (Geral)",
  "Nodrenya",
  "Ethugar",
  "Reinos Centrais",
  "Terras Livres",
  "Costa das Cinzas",
  "Arquipélago Oriental",
  "Mar Interior"
];

function montarCabecalho() {
  const header = document.getElementById('header-principal');
  if (!header) return;

  const paginaAtual = window.location.pathname.split('/').pop() || 'index.html';

  header.innerHTML = `
    <div class="barra-mundo">
      <div class="container barra-mundo-conteudo">
        <span>📜 <strong>14 de Colheita, Ano 13 da Quarta Era</strong> · Outono</span>
        <span>🌙 Lynlyf: Crescente | Yggfret: Gibosa Crescente</span>
        <span>❄️ Garoa fria e névoa baixa em Nodrenya</span>
      </div>
    </div>

    <div class="container cabecalho-conteudo">
      <a href="index.html" class="logo-site">CRÔNICAS DE DAGMAR</a>

      <nav class="nav-principal">
        <a href="index.html" class="${paginaAtual === 'index.html' ? 'ativo' : ''}">Início</a>
        <a href="geografia.html" class="${paginaAtual === 'geografia.html' ? 'ativo' : ''}">Geografia</a>
        <a href="lore.html" class="${paginaAtual === 'lore.html' ? 'ativo' : ''}">Lore & História</a>
        <a href="poderes.html" class="${paginaAtual === 'poderes.html' ? 'ativo' : ''}">Poderes de Dagmar</a>
        <a href="linha-do-tempo.html" class="${paginaAtual === 'linha-do-tempo.html' ? 'ativo' : ''}">Linha do Tempo</a>
        <a href="cronicas.html" class="${paginaAtual === 'cronicas.html' ? 'ativo' : ''}">Crônicas</a>

        <div class="busca-global-wrapper">
          <input type="text" id="input-busca-global" placeholder="Buscar NPC, local, facção..." autocomplete="off">
          <div id="resultados-busca-global" class="dropdown-busca"></div>
        </div>

        <button type="button" id="btn-tema" class="btn-tema" title="Alternar tema">🌙 Escuro</button>
      </nav>
    </div>
  `;

  inicializarTema();
  inicializarBuscaGlobal();
}

function montarRodape() {
  const footer = document.getElementById('footer-principal');
  if (!footer) return;

  footer.innerHTML = `
    <div class="container">
      <p>Compêndio Oficial do Cenário de Dagmar • Todos os registros reservados.</p>
      <p style="margin-top: 0.4rem;">
        <a href="editor.html" style="color: var(--texto-suave); text-decoration: none; font-size: 0.85rem;">
          🗝️ Escrivaninha do Guardião
        </a>
      </p>
    </div>
  `;
}

function inicializarTema() {
  const btn = document.getElementById('btn-tema');
  const temaSalvo = localStorage.getItem('dagmar-tema') || 'escuro';
  if (temaSalvo === 'claro') {
    document.body.classList.add('tema-claro');
    if (btn) btn.textContent = '☀️ Pergaminho';
  }

  if (btn) {
    btn.addEventListener('click', () => {
      document.body.classList.toggle('tema-claro');
      const ehClaro = document.body.classList.contains('tema-claro');
      localStorage.setItem('dagmar-tema', ehClaro ? 'claro' : 'escuro');
      btn.textContent = ehClaro ? '☀️ Pergaminho' : '🌙 Escuro';
    });
  }
}

function inicializarBuscaGlobal() {
  const input = document.getElementById('input-busca-global');
  const dropdown = document.getElementById('resultados-busca-global');
  if (!input || !dropdown) return;

  input.addEventListener('input', () => {
    const termo = input.value.toLowerCase().trim();
    if (termo.length < 2) {
      dropdown.style.display = 'none';
      return;
    }

    let resultados = [];

    // Busca em artigos (Geografia, Lore, Crônicas)
    if (typeof obterTodosArtigos === 'function') {
      obterTodosArtigos().forEach(art => {
        if ((art.titulo + ' ' + art.resumo + ' ' + (art.subregiao || '')).toLowerCase().includes(termo)) {
          resultados.push({
            titulo: art.titulo,
            subtitulo: `${art.categoria.toUpperCase()} · ${art.subregiao || ''}`,
            url: `artigo.html?id=${art.id}`
          });
        }
      });
    }

    // Busca em Os Imortais
    if (typeof DADOS_IMORTAIS !== 'undefined') {
      DADOS_IMORTAIS.forEach(im => {
        if ((im.nome + ' ' + (im.epiteto || '') + ' ' + (im.raca || '') + ' ' + (im.dominios || []).join(' ')).toLowerCase().includes(termo)) {
          resultados.push({
            titulo: im.nome,
            subtitulo: `OS IMORTAIS · Raça: ${im.raca || ''}`,
            url: `poderes.html?aba=imortais`
          });
        }
      });
    }

    // Busca em Facções
    if (typeof DADOS_FACCOES !== 'undefined') {
      DADOS_FACCOES.forEach(fac => {
        if ((fac.nome + ' ' + (fac.tipo || '') + ' ' + (fac.sede || '') + ' ' + (fac.lideranca || '')).toLowerCase().includes(termo)) {
          resultados.push({
            titulo: fac.nome,
            subtitulo: `FACÇÃO · ${fac.tipo || ''}`,
            url: `poderes.html?aba=faccoes`
          });
        }
      });
    }

    if (resultados.length === 0) {
      dropdown.innerHTML = `<div class="item-busca">Nenhum registro encontrado.</div>`;
    } else {
      dropdown.innerHTML = resultados.slice(0, 8).map(r => `
        <a href="${r.url}" class="item-busca">
          <strong>${r.titulo}</strong>
          <small>${r.subtitulo}</small>
        </a>
      `).join('');
    }
    dropdown.style.display = 'block';
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.busca-global-wrapper')) {
      dropdown.style.display = 'none';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  montarCabecalho();
  montarRodape();
});
