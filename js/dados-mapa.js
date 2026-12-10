// =========================================================================
// BASE OFICIAL DE MARCADORES DO ATLAS DE DAGMAR
// =========================================================================
const marcadoresIniciaisMapa = [
  {
    "id": 1,
    "regiaoMapa": "todas",
    "nome": "Nodrenya",
    "tipo": "regiao",
    "coords": [
      4072,
      2664
    ],
    "descricao": "Fronteira norte vigiada pelas antigas torres.",
    "artigoId": 1
  },
  {
    "id": 2,
    "regiaoMapa": "todas",
    "nome": "Ustrya",
    "tipo": "regiao",
    "coords": [
      8608,
      4224
    ],
    "descricao": "Cidades muradas e rotas mercantes centrais.",
    "artigoId": null
  },
  {
    "id": 3,
    "regiaoMapa": "todas",
    "nome": "Ethugar",
    "tipo": "regiao",
    "coords": [
      6560,
      4268
    ],
    "descricao": "Terras marcadas pela queda da Primeira Aliança.",
    "artigoId": null
  },
  {
    "id": 4,
    "regiaoMapa": "todas",
    "nome": "Torre Atalaia",
    "tipo": "fortaleza",
    "coords": [
      4983,
      3012
    ],
    "descricao": "Posto avançado onde ocorreu o cerco na Sessão 01.",
    "artigoId": 4
  },
  {
    "id": 1796848647431,
    "regiaoMapa": "Ustrya",
    "nome": "Cidade de Allura",
    "tipo": "cidade",
    "coords": [
      8408,
      4609
    ],
    "descricao": "Capital da província de Ustrya",
    "artigoId": null
  },
  {
    "id": 1796848969076,
    "regiaoMapa": "todas",
    "nome": "Cidade de Allura",
    "tipo": "cidade",
    "coords": [
      8406,
      4603
    ],
    "descricao": "Capital da província de Ustrya",
    "artigoId": null
  }
];

function obterTodosMarcadoresMapa() {
  const salvosLocais = JSON.parse(localStorage.getItem("dagmar_marcadores_mapa")) || [];
  // editados neste navegador substituem o oficial de mesmo id; marcos apagados ficam com removido: true até publicar
  const porId = new Map(marcadoresIniciaisMapa.map((p) => [p.id, p]));
  salvosLocais.forEach((p) => porId.set(p.id, p));
  return [...porId.values()].filter((p) => !p.removido);
}
