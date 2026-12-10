# Passo 2 de 2: transforma as máscaras em selos de cera iluminados (img/selos/<slug>.webp).
# Uso: python3 selos.py <pasta-das-mascaras> [saida]
import glob, os, sys
import numpy as np
from PIL import Image

ent = sys.argv[1]
sai = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "../img/selos")
TAM = 224  # 2x de um selo de 112px CSS

CERAS = {  # cor base da cera (sRGB 0..1)
    "regiao": (0.42, 0.075, 0.05),   # sangue seco
    "dagmar": (0.20, 0.12, 0.075),   # âmbar-negro
    "novo": (0.66, 0.12, 0.06),      # vermelhão fresco
}

def m(caminho):
    if not os.path.exists(caminho):
        return None
    return np.asarray(Image.open(caminho).convert("L"), np.float32) / 255

def blur(a, r):  # gaussiano por FFT (PIL não borra imagens float)
    fy = np.fft.fftfreq(a.shape[0])[:, None]
    fx = np.fft.fftfreq(a.shape[1])[None, :]
    k = np.exp(-2 * (np.pi * r) ** 2 * (fx ** 2 + fy ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * k)).astype(np.float32)

def ruido(shape, r, seed):
    g = np.random.default_rng(seed).standard_normal(shape).astype(np.float32)
    g = blur(g, r)
    return g / (np.abs(g).max() + 1e-6)

def normais(h, escala):
    gy, gx = np.gradient(h * escala)
    n = np.dstack([-gx, -gy, np.ones_like(h)])
    return n / np.linalg.norm(n, axis=2, keepdims=True)

def unit(v):
    v = np.array(v, np.float32)
    return v / np.linalg.norm(v)

def selo(slug, seed):
    cera, face, grav, fita = (m(f"{ent}/{slug}-{k}.png") for k in ("cera", "face", "gravura", "fita"))
    sh = cera.shape
    # domo: a cera escorre e fica fina na borda
    dome = np.clip(blur(cera, 10) * 2 - 1, 0, 1) ** 0.5
    # face prensada: plana e mais baixa, com degrau suave; a cera expulsa sobe um rebordo em volta
    f = blur(face, 2.2)
    rebordo = np.clip(blur(face, 9) - f, 0, 1) * 1.6
    h = dome * (1 - f) + (0.46 + 0.12 * blur(face, 40)) * f + rebordo * 0.35 * cera
    h += blur(grav, 1.0) * 0.2 * f                      # gravura em alto-relevo
    h += ruido(sh, 18, seed) * 0.035 * dome + ruido(sh, 3, seed + 1) * 0.006  # ondulação e grão
    # bolhas pequenas de ar
    rng = np.random.default_rng(seed + 2)
    bol = np.zeros(sh, np.float32)
    for _ in range(6):
        y, x = rng.integers(60, sh[0] - 60, 2)
        if cera[y, x] > 0.9:
            bol[y, x] = 1
    h -= np.clip(blur(bol, 2.2) * 60, 0, 1) * 0.04
    h *= cera

    n = normais(h, 105)
    L = unit((-0.55, -0.65, 0.75))
    V = np.array((0, 0, 1), np.float32)
    H = unit(L + V)
    dif = np.clip((n * L).sum(2), 0, 1)
    nh = np.clip((n * H).sum(2), 0, 1)
    spec = nh ** 120 * 1.3 + nh ** 18 * 0.22
    ao = np.clip(1 + (h - blur(h, 7)) * 5, 0.55, 1.08)

    tipo = "novo" if slug == "novo" else "dagmar" if slug == "dagmar" else "regiao"
    base = np.array(CERAS[tipo], np.float32)
    fino = (1 - dome) * cera                               # borda fina deixa passar luz
    cor = base * (0.30 + 0.95 * dif[..., None]) * ao[..., None]
    cor += base * fino[..., None] * 0.45                   # translucidez
    cor += spec[..., None] * np.array((1.0, 0.93, 0.85)) * (0.75 if tipo == "dagmar" else 1)
    alfa = cera.copy()

    if fita is not None:  # fitas de seda sob a cera
        yy = np.arange(sh[0], dtype=np.float32)[:, None] / sh[0]
        xx = np.arange(sh[1], dtype=np.float32)[None, :] / sh[1]
        dobra = 0.55 + 0.45 * np.sin(xx * 70 + yy * 18) ** 2
        seda = np.array((0.45, 0.07, 0.05)) * dobra[..., None] * (0.6 + 0.5 * yy)[..., None]
        sob = fita * (1 - cera)
        cor = cor * (1 - sob[..., None]) + seda * sob[..., None]
        alfa = np.maximum(alfa, fita)

    rgb = np.clip(cor, 0, 1) ** (1 / 1.15)
    img = np.dstack([rgb, alfa[..., None]])
    out = Image.fromarray((img * 255).astype(np.uint8), "RGBA")
    out = out.crop(out.getbbox())
    out = out.resize((TAM, round(TAM * out.height / out.width)), Image.LANCZOS)
    out.save(f"{sai}/{slug}.webp", quality=84, method=6)

os.makedirs(sai, exist_ok=True)
slugs = sorted({os.path.basename(p).rsplit("-", 1)[0] for p in glob.glob(f"{ent}/*-cera.png")})
assert slugs, "nenhuma máscara encontrada"
for i, s in enumerate(slugs):
    selo(s, 7 + i * 13)
print(len(slugs), "selos em", os.path.abspath(sai))
