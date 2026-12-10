---
name: Crônicas de Dagmar
description: Códice rubricado. Pergaminho claro e gasto, tinta ferrogálica e rubrica de sangue seco.
colors:
  rubrica-sangue: "#6d1a12"
  tinta-ferrogalica: "#2a1d15"
  titulo-carvao: "#2a1a10"
  tinta-desbotada: "#4b3526"
  bronze-gravado: "#7a5a2e"
  pergaminho: "#d6be92"
  pergaminho-claro: "#ead9b5"
  cera-vermelhao: "#a5301b"
typography:
  display:
    fontFamily: "Grenze Gotisch, Georgia, serif"
    fontSize: "64px"
    fontWeight: 700
    lineHeight: 1
  headline:
    fontFamily: "Grenze Gotisch, Georgia, serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: "Grenze, Georgia, serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Alegreya, Georgia, serif"
    fontSize: "18.5px"
    fontWeight: 400
    lineHeight: 1.64
  label:
    fontFamily: "Grenze, Georgia, serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  none: "0px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "18px"
  lg: "34px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "transparent"
    textColor: "{colors.titulo-carvao}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "10px 22px"
  button-primary-hover:
    backgroundColor: "rgba(109,26,18,.08)"
    textColor: "{colors.titulo-carvao}"
  link-wiki:
    textColor: "{colors.tinta-ferrogalica}"
  input-busca:
    backgroundColor: "transparent"
    textColor: "{colors.tinta-ferrogalica}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
  nav-item:
    textColor: "{colors.tinta-ferrogalica}"
    typography: "{typography.title}"
  nav-item-active:
    textColor: "{colors.rubrica-sangue}"
---

# Design System: Crônicas de Dagmar

## Overview

**Creative North Star: "O Códice Rubricado"**

O site é um manuscrito de arquivo que alguém guardou mal: pergaminho claro e quente, gasto nas bordas, com manchas de oxidação e, aqui e ali, sangue seco. O texto é escrito em tinta ferrogálica (marrom-preto) e as rubricas (títulos de seção, capitulares, marcas de estado) vêm no vermelho escuro dos escribas. A paz é a superfície. A podridão aparece só nos detalhes (a mancha, a borda queimada, o lacre), nunca por cima da leitura.

É um sistema de leitura antes de tudo: medida de texto contida, ritmo generoso, um título por bloco. O ornamento vem de capas de couro gravadas e de códices: cantos de moldura, filetes duplos com fecho e vinhetas no fim de seção. Ele marca estrutura, nunca preenche espaço. No celular o códice perde a moldura e fica limpo, como uma página de livro.

**Key Characteristics:**
- Base clara e quente, sem tema escuro.
- Gótica (Grenze Gotisch) só em títulos. O corpo é humanista (Alegreya).
- Ornamento a traço, em bronze, sempre com função estrutural.
- Sem cantos arredondados, sem sombras de interface, sem animação.
- Assets realistas (papel, selos de cera) só onde carregam significado.

## Colors

Paleta de manuscrito: uma tinta, uma rubrica e um metal sobre pergaminho.

### Primary
- **Rubrica de Sangue Seco** (#6d1a12): títulos de seção (h2), capitular, item de navegação ativo, links de ação e foco. É a voz do escriba: marca o que é estrutura ou estado.

### Secondary
- **Bronze Gravado** (#7a5a2e): exclusivo de ornamento (cantos, filetes, vinhetas, losangos, sublinhado de wiki-link). Nunca é cor de texto: no papel ele fica em 3,5:1, abaixo do mínimo de leitura.

### Tertiary
- **Cera de Vermelhão** (#a5301b): reservada ao selo "novo". Nenhum outro elemento usa esse vermelho vivo.

### Neutral
- **Tinta Ferrogálica** (#2a1d15): texto corrido e ícones a tinta (9:1 no papel).
- **Carvão de Título** (#2a1a10): títulos principais (h1) e o logotipo.
- **Tinta Desbotada** (#4b3526): texto secundário, legendas, metadados, rodapé, bordas de botões e campos (6,3:1 no papel liso, 5:1 no papel mais escuro).
- **Pergaminho** (#d6be92): cor-base sob a textura `img/papel/papel.webp`.
- **Pergaminho Claro** (#ead9b5): superfícies elevadas sobre o mapa (balão, legenda, medalhão dos marcadores).

### Named Rules
**A Regra do Metal Mudo.** Bronze nunca escreve. Se é texto, é tinta ou tinta desbotada. Se é ornamento, é bronze.

**A Regra do Vermelhão Único.** O vermelho vivo pertence ao selo "novo". A rubrica é sangue seco, não vermelho de alerta.

## Typography

**Display Font:** Grenze Gotisch (com Georgia)
**Body Font:** Alegreya (com Georgia)
**Label Font:** Grenze (com Georgia)

**Character:** uma gótica de títulos legível, com uma humanista de livro para leitura longa. A Grenze faz a ponte: é a mesma família da gótica, em versão romana, para navegação e rótulos.

### Hierarchy
- **Display** (700, 64px desktop / 42px celular, 1): título do registro e da página. Logotipo em 800, 52px.
- **Headline** (700, 34px, 1.1): títulos de seção, em rubrica.
- **Title** (600, 20px, 1.3): títulos de item em listas e índices, e botões (17–18px).
- **Body** (400, 18.5px desktop / 17.5px celular, 1.64): texto corrido. Medida máxima de 680px, ou 65 a 75 caracteres.
- **Label** (400, 15px): metadados, legendas, rodapé e linha do mundo. Itálico para legendas e datas.
- **Capitular** (Grenze Gotisch 800, 96px / 76px, rubrica): primeira letra do primeiro parágrafo do registro.

### Named Rules
**A Regra do Algarismo Romano.** Números romanos ("Capítulo I") vão em Grenze, nunca em gótica: o I gótico se lê como J.

**A Regra da Gótica Curta.** Gótica só em títulos de até duas linhas. Nada de corpo, botões ou rótulos em gótica.

## Layout

O conteúdo mora num contêiner de 1180px centralizado. O registro usa duas colunas no desktop: sumário à esquerda (220px) e texto em até 680px, com 56px entre elas e 84–96px de margem interna dentro da moldura. A home divide "Registros recentes" e "Atlas" em duas colunas iguais.

Abaixo de 760px tudo vira uma coluna só, com 20–22px de margem lateral. A moldura e os cantos somem, a busca vai para a linha de baixo, e as manchas decorativas são escondidas. O celular é uma página de livro limpa.

O ritmo segue a escala 6 / 10 / 18 / 34 / 56px. Há mais espaço acima de um título do que abaixo dele (h2: 30px acima, 10px abaixo). O `html` usa `overflow-x: clip` para que nenhuma decoração crie rolagem lateral.

## Elevation & Depth

Não há sombra de interface: a profundidade é física, de objeto sobre papel. Três camadas fazem isso: a textura do papel (`papel.webp`, repetida), a borda queimada presa à janela (`borda.webp`) e a mancha ocasional (`mancha.webp`, em multiply). Superfícies sobre o mapa usam pergaminho claro com filete duplo, não sombra.

### Shadow Vocabulary
- **Objeto sobre o papel** (`filter: drop-shadow(1px 2px 1.5px rgba(30,14,6,.45))`): só para assets físicos (selos de cera, marcadores do atlas).

### Named Rules
**A Regra do Objeto.** Só coisas que existiriam fisicamente sobre uma mesa (lacre, marcador, folha solta) projetam sombra. Botão, campo e cartão nunca.

## Shapes

Tudo tem canto vivo (0px). Contornos usam o **filete duplo de códice**: uma borda de 1,6px em tinta desbotada mais um contorno interno de 1px a 5–7px de distância (`outline-offset` negativo). Isso vale para botões, figuras, painéis do editor e a legenda do mapa. As figuras ganham losangos de bronze de 11px nos quatro cantos. Formas orgânicas (borda rasgada, cera, mancha) vêm de assets ou máscaras desenhadas, nunca de `border-radius`.

## Components

### Buttons
- **Shape:** canto vivo (0px), filete duplo em tinta desbotada.
- **Primary:** fundo transparente, texto carvão, Grenze 600 de 17–18px, padding de 10px 22px.
- **Hover / Focus:** hover com véu de rubrica (`rgba(109,26,18,.08)`). Foco com contorno de 2px em rubrica, 3px para fora.
- **Ferramenta (editor):** 36px de altura sem borda em repouso, borda em tinta desbotada no hover. Quando ativa, o texto fica em rubrica. No celular, os alvos precisam de pelo menos 44px.

### Cards / Containers
- **Corner Style:** 0px.
- **Background:** o próprio papel. Painéis do editor usam um véu de `rgba(250,240,215,.3)`.
- **Shadow Strategy:** nenhuma (ver Elevation & Depth).
- **Border:** filete duplo.
- **Internal Padding:** 18–34px.

### Inputs / Fields
- **Style:** a busca é uma linha só (borda inferior de 1px em tinta desbotada, Grenze itálico). Os campos do editor usam borda de 1px em tinta desbotada sobre o papel.
- **Focus:** a borda engrossa para 2px em rubrica. O foco precisa ser visível em todo controle.

### Navigation
- **Style:** Grenze de 19px em tinta, com 26px entre itens. O item ativo fica em rubrica, com sublinhado de 2px e `aria-current`.
- **Mobile:** a navegação quebra em linha abaixo do logotipo.
- **Rodapé:** repete a navegação e termina com o link "Escrivaninha do Guardião", acompanhado do ícone de chave.

### Filete ornamental
Divisor único do site: linha dupla de 1px com o fecho (`orn-fecho`, do sprite `img/ornamentos.svg`) no centro, em bronze. É usado entre cabeçalho e conteúdo, entre seções e no rodapé. Todo `<hr>` vira filete.

### Selo de cera
Imagem realista (`img/selos/<regiao>.webp`) com a inicial da região e o nome gravado no anel. Dagmar tem cera âmbar-negra, as regiões cera de sangue seco. O selo "novo" (vermelhão, com fitas) se sobrepõe ao selo da região quando o registro foi criado há menos de 2 dias (`js/selos.js`). O selo é estático.

### Marcador do atlas
Medalhão de pergaminho claro com anel duplo em tinta e ponta, com ícone a tinta: cidade, fortaleza, ruína ou região (região em rubrica). Símbolos `pino-base` e `ic-*` em `img/ornamentos.svg`.

## Do's and Don'ts

### Do:
- **Do** usar bronze (#7a5a2e) só em ornamento, e tinta ou tinta desbotada em todo texto.
- **Do** usar o filete ornamental em toda divisão de conteúdo.
- **Do** manter o texto corrido em até 680px, com entrelinha de 1.64.
- **Do** dar a cada asset uma função (identificar região, marcar novo, localizar no mapa, sinalizar erro).
- **Do** testar cada tela a 390px de largura: uma coluna, sem moldura, sem rolagem lateral.

### Don't:
- **Don't** usar animação ou transição decorativa. O site é estático por decisão.
- **Don't** criar um tema escuro.
- **Don't** usar emoji como ícone. Ícones são desenhados a traço, em `img/ornamentos.svg`.
- **Don't** arredondar cantos nem usar sombra em botões, campos ou cartões.
- **Don't** adicionar manchas, caveiras, texturas em botões ou ornamentos "de clima" sem função.
- **Don't** escrever algarismos romanos em gótica.
