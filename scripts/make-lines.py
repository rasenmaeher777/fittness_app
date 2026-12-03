# Erzeugt die Deko-Linien in img/: python3 scripts/make-lines.py img page=3 accent=6 light=3
# Erzeugt schleifenförmige, organische Linien (Random Walk mit weich wechselnder Krümmung).
import math, random, sys, pathlib

def stroke(rng, W, H, steps=260, step=9):
    # Start irgendwo am Rand, Richtung grob ins Bild
    side = rng.choice('ltrb')
    if side == 'l': x, y, a = -60, rng.uniform(0, H), rng.uniform(-.6, .6)
    elif side == 'r': x, y, a = W + 60, rng.uniform(0, H), math.pi + rng.uniform(-.6, .6)
    elif side == 't': x, y, a = rng.uniform(0, W), -60, math.pi / 2 + rng.uniform(-.6, .6)
    else: x, y, a = rng.uniform(0, W), H + 60, -math.pi / 2 + rng.uniform(-.6, .6)
    k, pts = 0.0, []
    for i in range(steps):
        k += rng.uniform(-.012, .012)
        k = max(-.055, min(.055, k)) * .985
        # sanft zurück ins Bild lenken
        cx, cy = W / 2 - x, H / 2 - y
        if x < -80 or x > W + 80 or y < -80 or y > H + 80:
            want = math.atan2(cy, cx); d = (want - a + math.pi) % (2 * math.pi) - math.pi
            k += d * .02
        a += k
        x += math.cos(a) * step; y += math.sin(a) * step
        if i % 4 == 0: pts.append((x, y))
    return pts

def path(pts):
    d = f"M{pts[0][0]:.0f} {pts[0][1]:.0f}"
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{c1[0]:.0f} {c1[1]:.0f} {c2[0]:.0f} {c2[1]:.0f} {p2[0]:.0f} {p2[1]:.0f}"
    return d

def svg(seed, n, W, H, palette, widths, steps=260):
    rng = random.Random(seed)
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-linecap="round" stroke-linejoin="round">']
    for i in range(n):
        col, op = palette[i % len(palette)]
        out.append(f'<path d="{path(stroke(rng, W, H, steps))}" stroke="{col}" stroke-opacity="{op}" stroke-width="{rng.uniform(*widths):.0f}"/>')
    out.append('</g></svg>')
    return ''.join(out)

dst = pathlib.Path(sys.argv[1])
seeds = dict(arg.split('=') for arg in sys.argv[2:])
# Seitenhintergrund: warmes Grau wie in der Vorlage + ein paar orange Linien
(dst / 'lines-page.svg').write_text(svg(int(seeds.get('page', 7)), 7, 1000, 1000,
    [('#BDB3AA', .32), ('#FDBA74', .38), ('#D6CEC7', .4), ('#BDB3AA', .22), ('#FB923C', .22), ('#D6CEC7', .5), ('#BDB3AA', .28)], (14, 22)))
# Weiße Karten: orange Linien, sehr dezent
(dst / 'lines-accent.svg').write_text(svg(int(seeds.get('accent', 3)), 4, 800, 600,
    [('#F97316', .16), ('#FDBA74', .34), ('#EA580C', .11), ('#FDBA74', .26)], (12, 20), 200))
# Orange/dunkle Flächen: weiße Linien
(dst / 'lines-light.svg').write_text(svg(int(seeds.get('light', 5)), 5, 800, 600,
    [('#FFFFFF', .14), ('#FFFFFF', .08), ('#FED7AA', .16), ('#FFFFFF', .10), ('#FFFFFF', .06)], (12, 22), 200))
