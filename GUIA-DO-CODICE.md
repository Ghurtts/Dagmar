# Guia do Códice: como manter e ampliar o site de Dagmar

Este guia diz como fazer **coisas novas** no padrão "Códice rubricado". As regras do visual (cores, fontes, medidas, componentes) estão em `DESIGN.md`. Se este guia e o `DESIGN.md` discordarem, vale o `DESIGN.md`.

Ele foi escrito a partir da última revisão do Impeccable (polish de 9/12) e do que veio depois dela: estado do mundo, fases da lua, Linha do Tempo e Poderes.

---

## 1. As cinco regras que não se discutem

1. **Papel claro, uma identidade só.** Não existe tema escuro.
2. **Nada se mexe.** Sem animação e sem transição decorativa. Hover e foco mudam de estado na hora.
3. **Sem emoji.** Todo ícone é desenhado a traço, em `img/ornamentos.svg`.
4. **Cantos vivos.** `border-radius: 0` e nenhuma sombra em botões, campos ou cartões. Só objetos físicos (selos, a folha 404) têm `drop-shadow`.
5. **Um asset por função, nunca por clima.** Cada ornamento ou imagem identifica, marca, localiza ou separa alguma coisa. Se só serve para "dar clima", não entra. Por isso não há caveiras nem manchas de sangue decorativas.

Duas regras menores que costumam escapar:
- **Bronze (`#7a5a2e`) nunca é cor de texto.** Ele é só para ornamento.
- **Algarismos romanos não aparecem em letra gótica.** Os índices tiram o "VI -" do título na exibição.

---

## 2. Onde fica cada coisa

| O quê | Onde |
|---|---|
| Base visual compartilhada | `css/codice.css`: cores, fontes, papel, borda queimada, filete, moldura, botões, campos, diálogos, cabeçalho e rodapé. A lista de classes está no comentário do topo. |
| Páginas de leitura | `css/leitura.css`: início, lore, crônicas, artigo, busca, 404, Linha do Tempo, Poderes |
| Atlas | `css/atlas.css` + `js/atlas.js` |
| Escrivaninha | `css/escrivaninha.css` + `js/escrivaninha.js` (tela) + `js/escrivaninha-publicar.js` (GitHub, junção dos dados e testes) |
| Cabeçalho, rodapé, busca, ícones embutidos | `js/layout.js` |
| Texto dos registros (negrito, listas, imagens, tabelas, `[[links]]`) | `js/formatador.js` |
| Ordenação e rótulos dos índices | `js/indices.js` |
| Selos de cera | `js/selos.js` + `img/selos/` |
| Dados | `js/dados-*.js`. Eles são gravados pela Escrivaninha e pelo Modo Cartógrafo, então não mude o formato à mão. |
| `css/style.css` | Restos do visual antigo (28 linhas). **Não acrescente nada aqui.** |

---

## 3. Como implementar uma tela ou funcionalidade nova

Siga esta ordem.

1. **Leia o `DESIGN.md`** e escolha o modo da tela:
   - **Leitura:** lore, crônicas, Linha do Tempo, Poderes.
   - **Operação:** Escrivaninha, Modo Cartógrafo.
   Leitura pede ritmo e respiro. Operação pede clareza e precisão.
2. **Reaproveite antes de criar.** Use as classes de `codice.css`: `.moldura` com os 4 cantos, `.filete`, `.vinheta`, `.fecho`, `.texto`, `.tabela`, `.figura > .quadro`, `.btn`, `.ler`, `.campo`, `.vazio` e os diálogos. Os índices (lore, crônicas, Linha do Tempo) usam o mesmo filtro por região com `aria-pressed` e `?regiao=` no endereço. Repita esse padrão.
3. **CSS novo vai no arquivo da área.** Nunca em `style.css`, nunca `!important` (exceto contra o Leaflet) e nunca estilo dentro do HTML.
4. **Páginas novas** precisam:
   - do mesmo `<head>` das outras: favicon, `og:image` absoluto, `codice.css` + o CSS da área;
   - dos `<script>` de dados que a busca usa, para a busca do cabeçalho achar o conteúdo novo;
   - de um item em `paginasMenu` (`js/layout.js`);
   - de entrar em `buscarRegistros()` se tiverem conteúdo próprio.
5. **Dado novo editável:** se o conteúdo vai ser editado, ele precisa de uma seção na Escrivaninha. Siga o modelo de Imortais, Facções e Linha do Tempo:
   - lista, novo, editar e apagar, com a confirmação em diálogo;
   - publicar lê o arquivo atual do GitHub e troca **só o item editado**;
   - nunca suba rascunhos de outros itens;
   - em conflito (409), leia o arquivo de novo e tente outra vez;
   - inclua um teste do formato em `js/escrivaninha-publicar.js`, com ida e volta byte a byte do arquivo real.
6. **Texto da interface** em português, direto, sem jargão. Os estados vazios dizem o que falta e o que fazer, por exemplo "Nenhum marco registrado nesta era ainda". Um vínculo quebrado mostra "registro ainda não escrito".
7. **Acessibilidade mínima:**
   - contraste de pelo menos 4,5:1 no texto;
   - alvos de toque de pelo menos 44px no celular;
   - foco visível (2px rubrica);
   - títulos em ordem (h1 → h2 → h3, sem pular);
   - todo `<img>` com `alt`;
   - diálogos com `<dialog>`, nunca `alert`, `confirm` ou `prompt`.
8. **Celular (até 760px):** uma coluna, sem moldura lateral e sem rolagem para o lado.

---

## 4. Como criar assets

### 4.1 Ícones e ornamentos (traço)
- **Onde ficam:** em `img/ornamentos.svg`, como `<symbol>`. **Copie o mesmo símbolo para `ORNAMENTOS_SVG` no topo de `js/layout.js`.** A cópia existe para o site funcionar aberto direto do disco (`file://`), onde o navegador não lê um `.svg` externo. Se as duas versões divergirem, o ícone some num dos dois modos.
- **Como usar:** `<svg aria-hidden="true"><use href="#id-do-simbolo"/></svg>`, com `#id`, não com o caminho do arquivo. A exceção é a `404.html`, que usa `<base>`.
- **Como desenhar:**
  - grade 32×32 nos ícones (36×44 no pino do atlas), contorno com traço de 1.6 e detalhes e hachura mais finos, entre 0.7 e 1.1;
  - cor só com `currentColor`, para o ícone herdar a tinta ou a rubrica do lugar;
  - sombra e volume se fazem com **hachura cruzada recortada**, nunca com preenchimento chapado;
  - referências: `ic-cidade`, `ic-ruina`, `pino-base`, `lua-*`.
- **Nomes:** `orn-*` para ornamentos, `ic-*` para ícones de tipo, `pino-*` para o atlas, `lua-*` para as fases.
- **Ícones geométricos:** gere por script para a forma sair exata. Veja `ferramentas/luas.py`, que desenha as 8 fases com hachura por recorte. Confira o resultado em 18px, 26px e 96px: se duas variantes se confundem em 18px, engrosse a diferença.

### 4.2 Selos de cera (fotográficos)
Há um selo por região, mais o Dagmar (âmbar-negro) e o "novo" (vermelhão com fitas). O selo "novo" aparece em registros cujo `id` (data de criação) tem menos de 2 dias.

Para criar o selo de uma região nova:
1. Acrescente o nome em `REGIOES` de `ferramentas/selos-mascaras.js` (e em `REGIOES_DAGMAR` de `js/dados.js`).
2. Na raiz do projeto, rode `python3 -m http.server 8765`.
3. Em outro terminal, rode `node ferramentas/selos-mascaras.js /tmp/mascaras`. Isso gera as máscaras de relevo e precisa do Playwright.
4. Rode `python3 ferramentas/selos.py /tmp/mascaras`. Isso aplica a iluminação e grava `img/selos/<slug>.webp` em 224px.

O nome do arquivo sai de `slugDoSelo()`, em `js/selos.js`: sem acentos, minúsculas, hífens e sem o "(Geral)".

### 4.3 Papel e borda queimada
`ferramentas/papel.py` gera a textura de papel que repete sem emenda e a borda queimada. A borda usada no site é `img/papel/borda-lados.webp`: a borda original espelhada, para os lados repetirem sem emenda em páginas longas, aplicada com `border-image` sobre o documento inteiro. Não volte a esticar uma imagem até a altura da janela.

### 4.4 Imagens dos registros
São enviadas pela Escrivaninha. Ela reduz a imagem para no máximo 1600px, converte para WebP e grava em `img/registros/` (ou em `img/poderes/`) no momento de publicar. **A legenda é obrigatória e serve de texto alternativo.**

### 4.5 Antes de fazer qualquer asset novo, pergunte
- Qual é a função dele? Se a resposta for "deixar mais bonito", não faça.
- Já existe um asset que faz isso? Então reaproveite.
- Funciona em 18px e a 390px de largura?
- Tem emoji, sombra chapada ou cor fora da paleta? Então está errado.

---

## 5. Como verificar antes de entregar

1. Rode os testes, que precisam passar todos:
   ```
   node js/formatador.js
   node js/escrivaninha-publicar.js
   node js/indices.js
   node js/selos.js
   ```
2. Abra cada página mudada em **1440px e 390px**, **tanto pelo servidor local quanto direto do disco** (o Ghurtts e o felipe usam os dois). Confira:
   - nenhum erro no console;
   - sem rolagem lateral em 390px;
   - todos os ícones aparecendo.
3. Teste a publicação sempre com o GitHub **simulado**, nunca com uma chave real.
4. Rode uma revisão do Impeccable (`/impeccable polish` ou `/impeccable critique`) na área mudada.

---

## 6. Onde estamos, pela última revisão do Impeccable

- **Nota:** de cerca de 23/40 no protótipo para **34/40** depois do polimento (heurísticas de Nielsen).
- **Corrigido na revisão e depois dela:**
  - alvos de toque menores que 44px;
  - cantos arredondados no zoom do mapa;
  - estados vazios diferentes entre as páginas;
  - linhas longas demais na busca;
  - `style.css` morto, que caiu de 1418 para 28 linhas;
  - publicar levando todos os rascunhos;
  - senha do cartógrafo pedida por `prompt()`;
  - pinos fora do lugar;
  - ícones sumindo quando o site é aberto do disco.
- **Exceções aceitas de propósito:**
  - o anel redondo do pino selecionado no atlas, porque o medalhão é redondo;
  - a linha interna do botão em foco.
- **Riscos conhecidos:**
  - testado só no Chromium, sem leitor de tela;
  - o seletor de fases usa `:has()`, que não funciona em Safari e Firefox muito antigos;
  - a imagem escolhida e ainda não publicada fica só na memória e se perde se a página recarregar;
  - na primeira publicação de Poderes, o arquivo é reformatado e o GitHub mostra uma diferença grande uma única vez.
- **Pendências pequenas:**
  - figura do mapa no bloco Atlas da início;
  - pré-visualização da Escrivaninha com a capitular gótica;
  - o pino "Cidade de Allura" duplicado.

---

## 7. Como seguir daqui

- **Uma Escrivaninha só.** Depois de subir este pacote, use apenas a Escrivaninha nova. O editor antigo grava o estado do mundo em `js/dados.js`, que o site novo não lê.
- **Não desenvolva em paralelo no visual antigo.** Cada funcionalidade feita lá precisa ser refeita aqui. Funcionalidade nova se faz direto no Códice, seguindo a seção 3.
- **Antes de mexer no projeto, puxe o que está publicado** (`git pull`). A Escrivaninha publica direto no repositório, então os arquivos de dados mudam sozinhos.
- **Mudou o visual de propósito?** Atualize o `DESIGN.md` junto, para ele continuar sendo a fonte da verdade.
