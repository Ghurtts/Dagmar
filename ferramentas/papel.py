# Gera textura de papel velho tileável (fibras, manchas, linhas de papel artesanal) e decalques de foxing/borda.
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(13)
N = 768

def ruido(n, beta):
    # ruído 1/f^beta periódico (tileável) via FFT
    f = np.fft.fftfreq(n)
    fx, fy = np.meshgrid(f, f)
    r = np.sqrt(fx**2 + fy**2); r[0, 0] = 1
    spec = (rng.normal(size=(n, n)) + 1j * rng.normal(size=(n, n))) / r**beta
    spec[0, 0] = 0
    x = np.real(np.fft.ifft2(spec))
    return (x - x.mean()) / x.std()

base = np.array([214, 190, 146], float)          # papel de trapo envelhecido
manchado = 0.55 * ruido(N, 1.6) + 0.25 * ruido(N, 1.0)
grao = ruido(N, 0.2)
img = np.ones((N, N, 3)) * base
img += manchado[..., None] * np.array([17, 20, 24])          # nuvens de amarelamento
img += grao[..., None] * 3.2

# linhas de papel vergê (laid lines finas + chain lines espaçadas), tileáveis
y = np.arange(N)[:, None]; x = np.arange(N)[None, :]
laid = np.cos(2 * np.pi * y * 96 / N) * 1.6
chain = np.exp(-((((x % 128) - 64) / 2.2) ** 2)) * -4.5
img += (laid + chain)[..., None]

# fibras: traços curtos curvos, claros e escuros, com wrap
fib = np.zeros((N, N))
for _ in range(1400):
    px, py = rng.uniform(0, N, 2); a = rng.uniform(0, np.pi); L = rng.integers(10, 46)
    curv = rng.normal(0, .04); s = rng.choice([-1, 1]) * rng.uniform(.5, 1.0)
    for t in range(L):
        a += curv
        px += np.cos(a); py += np.sin(a)
        fib[int(py) % N, int(px) % N] += s
fibI = Image.fromarray(((fib + 4) * 32).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))
fib = (np.asarray(fibI, float) / 32 - 4)
img += fib[..., None] * np.array([15, 15, 16])

# foxing: pontinhos ferrugem espalhados
for _ in range(70):
    cx, cy = rng.uniform(0, N, 2); r = rng.uniform(1.2, 5.5)
    d = np.sqrt(((x - cx + N/2) % N - N/2) ** 2 + ((y - cy + N/2) % N - N/2) ** 2)
    m = np.exp(-(d / r) ** 2) * rng.uniform(.25, .7)
    img -= m[..., None] * np.array([38, 58, 78])

img = img.clip(0, 255).astype(np.uint8)
Image.fromarray(img).save('papel-tile.png')

# decalque de borda queimada/gasta (PNG com alfa) para os cantos do papel
M = 640
yy, xx = np.mgrid[0:M, 0:M] / M
borda = np.minimum.reduce([xx, yy, 1 - xx, 1 - yy])
irreg = ruido(M, 1.4) * .018 + ruido(M, .6) * .004
q = (borda + irreg).clip(0, 1)
alpha = (np.exp(-q / .035) * 210 + np.exp(-q / .16) * 70).clip(0, 255)
cor = np.zeros((M, M, 4), np.uint8); cor[..., 0] = 92; cor[..., 1] = 55; cor[..., 2] = 24; cor[..., 3] = alpha.astype(np.uint8)
Image.fromarray(cor, 'RGBA').save('papel-borda.png')

# mancha de vinho/sangue seco com auréola (decalque)
S = 420
yy, xx = np.mgrid[0:S, 0:S]
ang = np.arctan2(yy - S/2, xx - S/2); dist = np.hypot(yy - S/2, xx - S/2)
raio = 140 + 18 * np.sin(3 * ang + 1) + 10 * np.sin(7 * ang) + ruido(S, 1.2) * 6
anel = np.exp(-((dist - raio) / 4.5) ** 2) * 150 + (dist < raio) * 38 * (1 + ruido(S, 1.0) * .35)
mk = np.zeros((S, S, 4), np.uint8); mk[..., 0] = 96; mk[..., 1] = 24; mk[..., 2] = 14; mk[..., 3] = anel.clip(0, 255).astype(np.uint8)
Image.fromarray(mk, 'RGBA').filter(ImageFilter.GaussianBlur(1.1)).save('papel-mancha.png')
print('ok')
