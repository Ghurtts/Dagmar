# Crônicas de Dagmar: redesign "Códice rubricado"

Este pacote é o site inteiro com o visual novo: papel envelhecido, títulos góticos, selos de cera e moldura de couro gravado. Não tem tema escuro e não tem animação.

Os seus registros publicados até 10/12, às 9h, já estão dentro do pacote:
- crônicas I a VI;
- Linha do Tempo (6 eras e 10 marcos) e Poderes de Dagmar (Imortais e Facções);
- lore, com as imagens;
- os marcos do mapa;
- o estado do mundo.

## Como publicar no repositório Ghurtts/Dagmar

1. Descompacte o .zip.
2. No GitHub, abra o repositório e use **Add file > Upload files**.
3. Arraste para lá **todo o conteúdo** da pasta, incluindo as pastas `css`, `js` e `img`. Os arquivos com o mesmo nome são substituídos.
4. Faça o commit. Em cerca de 1 minuto o site em ghurtts.github.io/Dagmar mostra o visual novo.

Os arquivos antigos que não vêm no pacote (por exemplo `img/mapa-dagmar.webp` e `js/app.js`) podem ficar no repositório. O site novo não os usa.

## O que muda para você

- **A Escrivaninha (editor.html) é nova.** O acesso continua pelo rodapé ("Escrivaninha do Guardião") e a senha é a mesma. Ela fica nesta ordem:
  1. estado do mundo, estação e as duas luas, com o seletor de fases;
  2. o texto, com a pré-visualização ao lado;
  3. as publicações e os rascunhos.
- **Publicar envia só o registro aberto.** No editor antigo, publicar subia junto todos os rascunhos da categoria.
- **O estado do mundo agora fica em `js/dados-mundo.js`, e não mais em `js/dados.js`.** Use só a Escrivaninha nova. Se publicar o estado pelo editor antigo, ele não aparece no cabeçalho.
- **Imagens dos registros:** a Escrivaninha reduz o tamanho e grava em `img/registros/` quando você publica.
- **O Modo Cartógrafo (atlas)** tem tela de senha, que é a mesma sessão da Escrivaninha. Nele você pode:
  - arrastar os marcos;
  - clicar num marco para editá-lo ou apagá-lo;
  - publicar no GitHub com a mesma chave.
- **O mapa ficou mais leve:** 2,6 MB em vez de 11 MB.
- **Linha do Tempo e Poderes** estão no menu, no visual novo. A Escrivaninha tem seções para Imortais, Facções e Linha do Tempo (eras e marcos), além dos Registros, e cada uma publica só o item editado.
- **A busca** tem uma página própria (busca.html), e endereços errados caem numa página 404 temática.

## Chave do GitHub

A chave continua salva só no navegador. Você a configura em "Chave do GitHub", no topo da Escrivaninha, e ela precisa da permissão "Contents: read and write" no repositório Ghurtts/Dagmar.

## Para quem for mexer no código

- **Antes de criar qualquer coisa nova, leia o `GUIA-DO-CODICE.md`.** Ele explica como seguir o padrão em novas telas, como criar assets (ícones, selos, papel) e como verificar antes de publicar.
- Os geradores de assets estão em `ferramentas/`.

- O sistema visual (cores, fontes, ornamentos e regras) está descrito em `DESIGN.md`.
- Os ícones ficam em `img/ornamentos.svg`. Uma cópia deles fica no topo de `js/layout.js`, para o site funcionar também aberto direto do disco. Se mudar um, mude o outro.
