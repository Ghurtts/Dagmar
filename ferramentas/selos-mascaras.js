// Passo 1 de 2: desenha as máscaras de relevo de cada selo (forma da cera, face prensada, gravação, fitas).
// Uso: node selos-mascaras.js <saida>  (servidor local em :8765 na raiz do repo)  ->  depois: python3 selos.py <saida>
const { chromium } = require("playwright");
const saida = process.argv[2] || "/tmp/mascaras";
const REGIOES = ["Dagmar (Geral)", "Acar", "Adrary", "Asharya", "Broenia", "Edrya", "Eshen", "Estren", "Ethugar", "Ilha de Arvellian", "Ilha de Camnorr", "Ilha de Shairion", "Mvelym", "Nodrenya", "Rokesh", "Rotheim", "Tadror", "Ugradh", "Ustrya", "Venygrad"];

// Borda irregular, estável por nome.
function borda(semente) {
  let h = 0;
  for (const c of semente) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
  const n = 22, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, r = 44 + rnd() * 4.5 - (i % 4 === 0 ? rnd() * 2.5 : 0);
    pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2].map(v => v.toFixed(2));
  let d = `M${mid(pts[n - 1], pts[0])}`;
  pts.forEach((p, i) => { d += `Q${p.map(v => v.toFixed(2))} ${mid(p, pts[(i + 1) % n])}`; });
  return d + "Z";
}

const camadas = (letra, legenda, fita) => {
  const voltas = Math.max(1, Math.round(22 / (legenda.length + 3)));
  const texto = (legenda.toUpperCase() + " ✠ ").repeat(voltas);
  return {
    cera: `<path d="${borda(legenda)}" fill="#fff"/>`,
    face: `<circle cx="50" cy="50" r="37.5" fill="#fff"/>`,
    gravura: `<circle cx="50" cy="50" r="35.6" fill="none" stroke="#fff" stroke-width="1.3"/>
      <circle cx="50" cy="50" r="25.4" fill="none" stroke="#fff" stroke-width="1.1"/>
      <path id="anel" d="M50 19.6a30.4 30.4 0 1 1-0.01 0" fill="none"/>
      <text font-family="Grenze" font-weight="600" font-size="8.2" letter-spacing=".5" fill="#fff"><textPath href="#anel" textLength="189" lengthAdjust="spacing">${texto}</textPath></text>
      <text x="50" y="62" text-anchor="middle" font-family="Grenze Gotisch" font-weight="700" font-size="35" fill="#fff">${letra}</text>`,
    fita: fita ? `<path d="M42 64 26 119l11-7 7 9 7-55z" fill="#fff"/><path d="M58 64l16 55-11-7-7 9-7-55z" fill="#fff"/>` : "",
  };
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 512, height: 512 } });
  await p.goto("http://localhost:8765/js/selos.js");
  const fonte = `<link href="https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@700&family=Grenze:wght@600&display=swap" rel="stylesheet">`;
  const selos = [...REGIOES.map(r => ({ nome: r })), { nome: "Novo registro", letra: "N", slug: "novo", fita: true }];
  for (const s of selos) {
    const ctx = await p.evaluate(async (nome) => {
      await new Promise(r => { const t = document.createElement("script"); t.src = "/js/selos.js"; t.onload = r; document.head.append(t); });
      return { letra: letraDoSelo(nome), slug: slugDoSelo(nome), legenda: nome.replace(/\s*\(.*\)$/, "") };
    }, s.nome);
    const c = camadas(s.letra || ctx.letra, ctx.legenda, s.fita);
    for (const [k, svg] of Object.entries(c)) {
      if (!svg) continue;
      await p.setContent(`<!doctype html>${fonte}<style>body{margin:0;background:#000}</style><svg width="512" height="512" viewBox="-12 -4 124 124">${svg}</svg>`, { waitUntil: "networkidle" });
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: `${saida}/${s.slug || ctx.slug}-${k}.png` });
    }
  }
  await b.close();
})();
