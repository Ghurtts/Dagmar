// =========================================================================
// ESCRIVANINHA: publicação no GitHub (Contents API) e arquivos de dados
// Tudo aqui é puro ou recebe o fetch de fora; a interface fica em escrivaninha.js.
// Regra central: publicar um registro reescreve o arquivo da categoria a partir
// do conteúdo ATUAL no GitHub + a mudança desse único registro. Rascunhos locais
// de outros registros nunca entram.
// Autoverificação: `node js/escrivaninha-publicar.js`
// =========================================================================
const GITHUB_OWNER = "Ghurtts";
const GITHUB_REPO = "Dagmar";
const GITHUB_BRANCH = "main";

const ARQUIVOS_CATEGORIA = {
  cronicas: { arquivo: "js/dados-cronicas.js", variavel: "artigosCronicas", nome: "Crônicas" },
  geografia: { arquivo: "js/dados-geografia.js", variavel: "artigosGeografia", nome: "Geografia" },
  lore: { arquivo: "js/dados-lore.js", variavel: "artigosLore", nome: "Lore & História" }
};

const ROTULOS_CAMPOS = {
  titulo: "título", categoria: "categoria", subregiao: "região", campanha: "campanha",
  sessao: "sessão", imagem: "imagem do índice", data: "data no mundo", resumo: "resumo", textoCompleto: "texto"
};

// ---------- Arquivo de registros: `const X = [...];\n` (JSON identado em 2) ----------
function lerArquivoRegistros(texto, variavel) {
  const m = texto.match(new RegExp(`^\\s*const ${variavel} = ([\\s\\S]*?);?\\s*$`));
  if (!m) throw new Error(`O arquivo no GitHub não tem o formato esperado (const ${variavel} = [...]). Nada foi publicado.`);
  const lista = JSON.parse(m[1]);
  if (!Array.isArray(lista)) throw new Error(`${variavel} no GitHub não é uma lista. Nada foi publicado.`);
  return lista;
}

function escreverArquivoRegistros(variavel, lista) {
  return `const ${variavel} = ${JSON.stringify(lista, null, 2)};\n`;
}

// O que mudou entre duas versões de um registro: rótulos dos campos + linhas do texto
function resumirMudanca(antes, depois) {
  if (!antes || !depois) return [];
  const campos = Object.keys(ROTULOS_CAMPOS)
    .filter(k => k !== "textoCompleto" && (antes[k] || "") !== (depois[k] || ""))
    .map(k => ROTULOS_CAMPOS[k]);
  const la = (antes.textoCompleto || "").split("\n"), ld = (depois.textoCompleto || "").split("\n");
  const sa = new Set(la), sd = new Set(ld);
  const mais = ld.filter(l => l.trim() && !sa.has(l)).length;
  const menos = la.filter(l => l.trim() && !sd.has(l)).length;
  if (mais || menos) campos.push(`texto (${mais} linha${mais === 1 ? "" : "s"} nova${mais === 1 ? "" : "s"}, ${menos} removida${menos === 1 ? "" : "s"})`);
  return campos;
}

// registro = objeto a gravar, ou null para remover o id. Devolve o novo texto e o tipo de mudança.
function mesclarRegistro(textoArquivo, variavel, registro, id) {
  const lista = lerArquivoRegistros(textoArquivo, variavel);
  const alvoId = registro ? registro.id : id;
  const idx = lista.findIndex(a => a.id === alvoId);
  const antes = idx >= 0 ? lista[idx] : null;
  let mudanca;
  if (!registro) {
    if (idx < 0) return { texto: textoArquivo, mudanca: "ausente", antes, campos: [] };
    lista.splice(idx, 1);
    mudanca = "removido";
  } else if (idx >= 0) {
    lista[idx] = registro;
    mudanca = JSON.stringify(antes) === JSON.stringify(registro) ? "igual" : "alterado";
  } else {
    lista.unshift(registro);
    mudanca = "adicionado";
  }
  return { texto: escreverArquivoRegistros(variavel, lista), mudanca, antes, campos: resumirMudanca(antes, registro) };
}

// ---------- Listas dentro de arquivos maiores: js/dados-poderes.js e js/dados-cronologia.js ----------
// Cada lista é `const VAR = [ ... ];` com o `]` final na coluna 0 (JSON.stringify identado em 2, como grava
// o editor do Ghurtts). Só o texto da lista que mudou é trocado; comentários, a outra lista e as funções ficam.
const ARQUIVOS_PODERES = {
  imortal: { arquivo: "js/dados-poderes.js", variavel: "DADOS_IMORTAIS" },
  faccao: { arquivo: "js/dados-poderes.js", variavel: "DADOS_FACCOES" },
  era: { arquivo: "js/dados-cronologia.js", variavel: "ERAS_DAGMAR" },
  marco: { arquivo: "js/dados-cronologia.js", variavel: "marcosCronologiaIniciais" }
};
const reLista = (variavel) => new RegExp(`(const ${variavel} = )(\\[\\]|\\[[\\s\\S]*?\\n\\]);`);

function lerLista(texto, variavel) {
  const m = texto.match(reLista(variavel));
  if (!m) throw new Error(`O arquivo no GitHub não tem o formato esperado (const ${variavel} = [...]). Nada foi publicado.`);
  // o arquivo de exemplo foi escrito à mão, com chaves sem aspas (id: "x"); JSON não tem quebra de linha dentro de texto, então só casa chave
  const lista = JSON.parse(m[2].replace(/^(\s*)([A-Za-z_]\w*):/gm, '$1"$2":'));
  if (!Array.isArray(lista)) throw new Error(`${variavel} no GitHub não é uma lista. Nada foi publicado.`);
  return lista;
}

function trocarLista(texto, variavel, lista) {
  lerLista(texto, variavel); // lança o erro explicativo
  return texto.replace(reLista(variavel), (_, inicio) => `${inicio}${JSON.stringify(lista, null, 2)};`);
}

// item = objeto a gravar, ou null para remover o id. Item novo vai para o fim, como no editor antigo.
function mesclarItem(texto, variavel, item, id) {
  const lista = lerLista(texto, variavel);
  const alvo = String(item ? item.id : id);
  const idx = lista.findIndex(x => String(x.id) === alvo);
  const antes = idx >= 0 ? lista[idx] : null;
  let mudanca;
  if (!item) {
    if (idx < 0) return { texto, mudanca: "ausente", antes };
    lista.splice(idx, 1);
    mudanca = "removido";
  } else if (idx >= 0) {
    mudanca = JSON.stringify(antes) === JSON.stringify(item) ? "igual" : "alterado";
    lista[idx] = item;
  } else {
    lista.push(item);
    mudanca = "adicionado";
  }
  return { texto: trocarLista(texto, variavel, lista), mudanca, antes };
}

// ---------- js/dados-mundo.js: troca só o objeto, mantém comentários e o resto ----------
const RE_ESTADO = /const ESTADO_CAMPANHA_DAGMAR = \{[\s\S]*?\n\};/;
const CAMPOS_ESTADO = ["ativo", "dia", "mes", "ano", "era", "estacao", "luaLynlyf", "luaYggfret", "climaAtual"];

function lerEstado(textoArquivo) {
  const bloco = (textoArquivo.match(RE_ESTADO) || [])[0];
  if (!bloco) throw new Error("js/dados-mundo.js no GitHub não tem o bloco ESTADO_CAMPANHA_DAGMAR esperado. Nada foi publicado.");
  const estado = {};
  // chaves com ou sem aspas: o editor antigo do Ghurtts grava "dia": "14"
  bloco.replace(/^\s*"?(\w+)"?:\s*(.+?),?\s*$/gm, (_, k, v) => { estado[k] = JSON.parse(v); });
  return estado;
}

function serializarEstado(textoArquivo, estado) {
  if (!RE_ESTADO.test(textoArquivo)) lerEstado(textoArquivo); // lança o erro explicativo
  const linhas = CAMPOS_ESTADO.map(k => `  ${k}: ${JSON.stringify(k === "ativo" ? !!estado[k] : String(estado[k] || ""))}`);
  return textoArquivo.replace(RE_ESTADO, () => `const ESTADO_CAMPANHA_DAGMAR = {\n${linhas.join(",\n")}\n};`);
}

// ---------- Base64 com UTF-8 (acentos) ----------
function textoParaBase64(texto) {
  const bytes = new TextEncoder().encode(texto);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function base64ParaTexto(b64) {
  return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), c => c.charCodeAt(0)));
}

// ---------- Cliente da Contents API, com mensagens de erro em português ----------
class ErroGithub extends Error {
  constructor(mensagem, status) { super(mensagem); this.status = status; }
}

function criarGithub(token, fetchFn) {
  const fazer = fetchFn || ((...a) => fetch(...a));
  const base = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" };

  async function pedir(caminho, opcoes = {}) {
    let resp;
    try {
      resp = await fazer(base + caminho + (opcoes.method ? "" : `?ref=${GITHUB_BRANCH}`), { ...opcoes, headers, cache: "no-store" });
    } catch (e) {
      throw new ErroGithub("Sem conexão com o GitHub. Confira a internet e tente de novo.", 0);
    }
    if (resp.ok) return resp.json();
    let detalhe = "";
    try { detalhe = (await resp.json()).message || ""; } catch (e) { /* corpo vazio */ }
    const msgs = {
      401: "O GitHub recusou a chave (401): ela venceu, foi revogada ou foi colada errada. Gere outra e salve em “Chave do GitHub”.",
      403: resp.headers && resp.headers.get && resp.headers.get("x-ratelimit-remaining") === "0"
        ? "Limite de uso da API do GitHub atingido (403). Espere alguns minutos e tente de novo."
        : "A chave não tem permissão de escrita em Ghurtts/Dagmar (403). Dê a ela acesso “Contents: read and write”.",
      404: `Não encontrei ${caminho} em ${GITHUB_OWNER}/${GITHUB_REPO} (404). Confira se a chave tem acesso a esse repositório.`,
      409: "Conflito (409): o arquivo mudou no GitHub enquanto você publicava, mesmo depois de uma nova tentativa. Publique de novo.",
      422: `O GitHub recusou o envio (422)${detalhe ? `: ${detalhe}` : ""}.`
    };
    throw new ErroGithub(msgs[resp.status] || `Erro ${resp.status} do GitHub${detalhe ? `: ${detalhe}` : ""}.`, resp.status);
  }

  async function obter(caminho) {
    const dados = await pedir(caminho);
    // shortcut: a Contents API só devolve o conteúdo de arquivos até 1 MB; se os dados crescerem disso, trocar por Git Blobs API
    if (dados.encoding !== "base64") throw new ErroGithub(`${caminho} passou de 1 MB e não pode ser lido pela API de conteúdo.`, 0);
    return { texto: base64ParaTexto(dados.content), sha: dados.sha };
  }

  function gravar(caminho, conteudoBase64, sha, mensagem) {
    return pedir(caminho, { method: "PUT", body: JSON.stringify({ message: mensagem, content: conteudoBase64, sha, branch: GITHUB_BRANCH }) });
  }

  // Lê o arquivo, aplica transformar(texto) e grava. Em 409 relê e tenta mais uma vez.
  async function atualizar(caminho, transformar, mensagem) {
    for (let tentativa = 0; ; tentativa++) {
      const { texto, sha } = await obter(caminho);
      const novo = transformar(texto);
      try {
        return await gravar(caminho, textoParaBase64(novo), sha, mensagem);
      } catch (e) {
        if (e.status !== 409 || tentativa > 0) throw e;
      }
    }
  }

  return { obter, gravar, atualizar };
}

// ---------- Autoverificação ----------
if (typeof module !== "undefined" && require.main === module) {
  const assert = require("assert");
  const fs = require("fs");
  const path = require("path");

  // 1. Mesclar toca só o registro aberto: o arquivo remoto vem inteiro, os outros ficam intactos
  const remoto = escreverArquivoRegistros("artigosLore", [{ id: 1, titulo: "A" }, { id: 2, titulo: "B", textoCompleto: "x\ny" }]);
  const add = mesclarRegistro(remoto, "artigosLore", { id: 3, titulo: "C" });
  assert.strictEqual(add.mudanca, "adicionado");
  assert.deepStrictEqual(lerArquivoRegistros(add.texto, "artigosLore").map(a => a.id), [3, 1, 2]);
  const alt = mesclarRegistro(remoto, "artigosLore", { id: 2, titulo: "B2", textoCompleto: "x\nz\nw" });
  assert.strictEqual(alt.mudanca, "alterado");
  assert.deepStrictEqual(lerArquivoRegistros(alt.texto, "artigosLore"), [{ id: 1, titulo: "A" }, { id: 2, titulo: "B2", textoCompleto: "x\nz\nw" }]);
  assert.deepStrictEqual(alt.campos, ["título", "texto (2 linhas novas, 1 removida)"]);
  const rem = mesclarRegistro(remoto, "artigosLore", null, 1);
  assert.strictEqual(rem.mudanca, "removido");
  assert.deepStrictEqual(lerArquivoRegistros(rem.texto, "artigosLore").map(a => a.id), [2]);
  assert.strictEqual(mesclarRegistro(remoto, "artigosLore", null, 9).mudanca, "ausente");
  assert.strictEqual(mesclarRegistro(remoto, "artigosLore", { id: 1, titulo: "A" }).mudanca, "igual");
  assert.throws(() => mesclarRegistro("var x = 1", "artigosLore", { id: 1 }), /formato esperado/);

  // 2. Os arquivos reais fazem ida e volta byte a byte
  for (const { arquivo, variavel } of Object.values(ARQUIVOS_CATEGORIA)) {
    const t = fs.readFileSync(path.join(__dirname, "..", arquivo), "utf8");
    assert.strictEqual(escreverArquivoRegistros(variavel, lerArquivoRegistros(t, variavel)), t, arquivo);
  }

  // 3. Estado da campanha: só o objeto muda, o arquivo continua carregável e igual no resto
  const mundo = fs.readFileSync(path.join(__dirname, "dados-mundo.js"), "utf8");
  assert.strictEqual(serializarEstado(mundo, lerEstado(mundo)), mundo);
  const novoEstado = { ativo: false, dia: "2", mes: "Geada", ano: "14", era: "Quarta Era", estacao: "Inverno", luaLynlyf: "Cheia", luaYggfret: "Nova \"rubra\"", climaAtual: "Neve, vento" };
  const mundoNovo = serializarEstado(mundo, novoEstado);
  assert.deepStrictEqual(lerEstado(mundoNovo), novoEstado);
  assert.deepStrictEqual(new Function(mundoNovo + "; return ESTADO_CAMPANHA_DAGMAR;")(), novoEstado);
  assert.ok(mundoNovo.startsWith(mundo.split("const ESTADO")[0]));
  assert.throws(() => serializarEstado("const OUTRO = {};", novoEstado), /ESTADO_CAMPANHA_DAGMAR/);
  // formato do Ghurtts (chaves entre aspas, JSON) e o antigo (dataMundo/faseLua) também são lidos
  const comAspas = `const ESTADO_CAMPANHA_DAGMAR = ${JSON.stringify(novoEstado, null, 2)};`;
  assert.deepStrictEqual(lerEstado(comAspas), novoEstado);
  assert.deepStrictEqual(lerEstado(serializarEstado(comAspas, novoEstado)), novoEstado);
  assert.deepStrictEqual(lerEstado('const ESTADO_CAMPANHA_DAGMAR = {\n  ativo: true,\n  dataMundo: "x",\n  faseLua: "y"\n};'), { ativo: true, dataMundo: "x", faseLua: "y" });

  // 3b. Poderes e Linha do Tempo: troca só a lista e só o item
  const cronologia = fs.readFileSync(path.join(__dirname, "dados-cronologia.js"), "utf8");
  const poderes = fs.readFileSync(path.join(__dirname, "dados-poderes.js"), "utf8");
  const carregar = (t, vars) => new Function(`const localStorage = { getItem: () => null }; ${t}; return [${vars}];`)();
  // cronologia já está no formato JSON do editor: ida e volta byte a byte
  for (const v of ["ERAS_DAGMAR", "marcosCronologiaIniciais"]) assert.strictEqual(trocarLista(cronologia, v, lerLista(cronologia, v)), cronologia, v);
  assert.deepStrictEqual([lerLista(cronologia, "ERAS_DAGMAR"), lerLista(cronologia, "marcosCronologiaIniciais")], carregar(cronologia, "ERAS_DAGMAR, marcosCronologiaIniciais"));
  // poderes (escrito à mão, chaves sem aspas): os dados batem com o que o navegador carrega, e regravar dá
  // exatamente o arquivo que o editor do Ghurtts grava (sincronizarArquivoPoderes, editor de 09:03)
  const [imortaisReais, faccoesReais] = carregar(poderes, "DADOS_IMORTAIS, DADOS_FACCOES");
  assert.deepStrictEqual(lerLista(poderes, "DADOS_IMORTAIS"), imortaisReais);
  assert.deepStrictEqual(lerLista(poderes, "DADOS_FACCOES"), faccoesReais);
  const poderesRegravado = trocarLista(trocarLista(poderes, "DADOS_IMORTAIS", imortaisReais), "DADOS_FACCOES", faccoesReais);
  const cabecalho = poderes.split("const DADOS_IMORTAIS")[0];
  assert.strictEqual(poderesRegravado, `${cabecalho}const DADOS_IMORTAIS = ${JSON.stringify(imortaisReais, null, 2)};\n\nconst DADOS_FACCOES = ${JSON.stringify(faccoesReais, null, 2)};\n`);
  assert.strictEqual(trocarLista(poderesRegravado, "DADOS_IMORTAIS", imortaisReais), poderesRegravado);
  // o formato inteiro que o editor do Ghurtts grava (sincronizarArquivoPoderes) é lido e regravado igual
  const doGhurtts = `// x\n\nconst DADOS_IMORTAIS = ${JSON.stringify(imortaisReais, null, 2)};\n\nconst DADOS_FACCOES = ${JSON.stringify([], null, 2)};\n`;
  assert.strictEqual(trocarLista(doGhurtts, "DADOS_FACCOES", []), doGhurtts);
  assert.deepStrictEqual(lerLista(doGhurtts, "DADOS_FACCOES"), []);
  // mesclar: alterar um imortal não toca as facções; novo vai para o fim; remover; ids número x texto
  const novoIm = { ...imortaisReais[0], id: "imortal-2", nome: "Outro: \"aspas\"\nlinha" };
  const add2 = mesclarItem(poderes, "DADOS_IMORTAIS", novoIm);
  assert.strictEqual(add2.mudanca, "adicionado");
  assert.deepStrictEqual(carregar(add2.texto, "DADOS_IMORTAIS, DADOS_FACCOES"), [[...imortaisReais, novoIm], faccoesReais]);
  assert.ok(add2.texto.includes("const DADOS_FACCOES = [\n  {\n    id: \"faccao-exemplo-1\""), "facções ficam como estavam");
  assert.strictEqual(mesclarItem(add2.texto, "DADOS_IMORTAIS", { ...novoIm, nome: "B" }).mudanca, "alterado");
  assert.deepStrictEqual(lerLista(mesclarItem(add2.texto, "DADOS_IMORTAIS", null, "imortal-2").texto, "DADOS_IMORTAIS"), imortaisReais);
  assert.strictEqual(mesclarItem(poderes, "DADOS_IMORTAIS", imortaisReais[0]).mudanca, "igual");
  const marcos = lerLista(cronologia, "marcosCronologiaIniciais");
  const semPrimeiro = mesclarItem(cronologia, "marcosCronologiaIniciais", null, String(marcos[0].id));
  assert.strictEqual(semPrimeiro.mudanca, "removido");
  assert.deepStrictEqual(carregar(semPrimeiro.texto, "marcosCronologiaIniciais, ERAS_DAGMAR, obterErasCronologia().length"), [marcos.slice(1), lerLista(cronologia, "ERAS_DAGMAR"), 6]);
  assert.strictEqual(mesclarItem(cronologia, "ERAS_DAGMAR", null, "nada").mudanca, "ausente");
  const vazia = mesclarItem(doGhurtts, "DADOS_FACCOES", faccoesReais[0]);
  assert.deepStrictEqual(carregar(vazia.texto, "DADOS_FACCOES"), [faccoesReais]);
  assert.throws(() => mesclarItem("const DADOS_IMORTAIS = {};", "DADOS_IMORTAIS", novoIm), /formato esperado/);

  // 4. Base64 com acentos
  assert.strictEqual(base64ParaTexto(textoParaBase64("4ª Era — Nodrenya")), "4ª Era — Nodrenya");

  // 5. Cliente: 409 relê e tenta de novo uma vez; 401 vira mensagem clara
  (async () => {
    const resposta = (status, corpo) => ({ ok: status < 300, status, json: async () => corpo, headers: { get: () => null } });
    let puts = 0, gets = 0;
    const gh = criarGithub("t", async (url, op) => {
      if (!op.method) { gets++; return resposta(200, { encoding: "base64", sha: "s" + gets, content: textoParaBase64(remoto) }); }
      puts++;
      return puts === 1 ? resposta(409, { message: "conflict" }) : resposta(200, { commit: { html_url: "c" }, sha: JSON.parse(op.body).sha });
    });
    const r = await gh.atualizar("js/dados-lore.js", t => mesclarRegistro(t, "artigosLore", { id: 3 }).texto, "m");
    assert.strictEqual(gets, 2); assert.strictEqual(puts, 2); assert.strictEqual(r.sha, "s2");

    const sempre409 = criarGithub("t", async (url, op) => op.method ? resposta(409, {}) : resposta(200, { encoding: "base64", sha: "s", content: textoParaBase64(remoto) }));
    await assert.rejects(sempre409.atualizar("js/dados-lore.js", t => t, "m"), e => e.status === 409);
    await assert.rejects(criarGithub("t", async () => resposta(401, {})).obter("x"), /recusou a chave/);
    await assert.rejects(criarGithub("t", async () => { throw new TypeError("fail"); }).obter("x"), /Sem conexão/);
    console.log("escrivaninha-publicar: ok");
  })().catch(e => { console.error(e); process.exit(1); });
}
