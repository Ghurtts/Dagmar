# Gera os 8 símbolos de fase da lua (lua-*) a traço e hachura. Saída: luas.svg com os <symbol>;
# cole-os em img/ornamentos.svg E na cópia ORNAMENTOS_SVG no topo de js/layout.js.
import math
C, R = 16, 12
fases = [("nova", None), ("crescente", .35), ("quarto-crescente", 0), ("gibosa-crescente", -.35),
         ("cheia", "cheia"), ("gibosa-minguante", -.35), ("quarto-minguante", 0), ("minguante", .35)]
def escuro(x, y, k, waning):
    dx, dy = x - C, y - C
    if dx*dx + dy*dy > (R - 1.4)**2: return False   # hachura não encosta no contorno
    if k is None: return True
    t = k * math.sqrt(max(R*R - dy*dy, 0))
    return dx > -t if waning else dx < t
def hachura(k, waning, ang, passo=2.6):
    segs = []
    ux, uy = math.cos(ang), math.sin(ang); nx, ny = -uy, ux
    for i in range(-8, 9):
        o = i * passo
        ini = None
        s = -R
        while s <= R + .01:
            x, y = C + nx*o + ux*s, C + ny*o + uy*s
            d = escuro(x, y, k, waning)
            if d and ini is None: ini = (x, y)
            if (not d or s + .05 > R) and ini is not None:
                fim = (x - ux*.05, y - uy*.05) if not d else (x, y)
                if math.dist(ini, fim) > .6: segs.append(f"M{ini[0]:.1f} {ini[1]:.1f}L{fim[0]:.1f} {fim[1]:.1f}")
                ini = None
            s += .05
    return "".join(segs)
out = []
for i, (nome, k) in enumerate(fases):
    waning = i > 4
    corpo = f'<circle cx="16" cy="16" r="{R}" stroke-width="1.6"/>'
    if k == "cheia":
        corpo += f'<circle cx="16" cy="16" r="9.2" stroke-width=".7"/>'
    else:
        h = hachura(k, waning, math.pi/4) + hachura(k, waning, -math.pi/4, 3.4)
        corpo += f'<path stroke-width=".75" d="{h}"/>'
        if k is not None:
            if k == 0: corpo += '<path stroke-width="1.1" d="M16 4V28"/>'
            else:
                rx = abs(k) * R
                # terminador: onde termina a parte escura
                bulge_right = (k > 0) != waning
                corpo += f'<path stroke-width="1.1" d="M16 4A{rx:.1f} 12 0 0 {1 if bulge_right else 0} 16 28"/>'
    out.append(f'<symbol id="lua-{nome}" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round">{corpo}</g></symbol>')
open("luas.svg", "w").write("".join(out))
print(len("".join(out)))
