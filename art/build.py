#!/usr/bin/env python3
"""Draws every scene for "It Works in Gazebo" as flat vector art and renders PNGs.

    python3 art/build.py            # all scenes, both versions
    python3 art/build.py 05 12      # only scenes whose file name starts with 05 or 12

Output: images/ (with caption text) and images-no-text/ (text left out for your editor).
"""
import math, os, random, subprocess, sys, tempfile

W, H = 1920, 1080
INK, NIGHT, INDIGO, NAVY, SLATE = '#070718', '#0d0d2a', '#16164a', '#1e2260', '#2a2f66'
MAG, CYAN, ORG, CREAM, GREEN, RED = '#ff4fd8', '#3df0ff', '#ff9a3c', '#ffe9c9', '#5cff8f', '#ff4d5e'
TAPE, SKIN, WOOD, YEL = '#c9ccd6', '#b87850', '#6b4226', '#ffd23c'
MONO = "Menlo, Monaco, monospace"
KAN = "'Kannada Sangam MN', 'Kannada MN', 'Noto Sans Kannada', sans-serif"
CAPTIONS = True
_uid = [0]


def uid():
    _uid[0] += 1
    return f'u{_uid[0]}'


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def R(x, y, w, h, fill, rx=0, stroke=None, sw=0, extra=''):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"{st} {extra}/>'


def Ci(cx, cy, r, fill, stroke=None, sw=0, extra=''):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}"{st} {extra}/>'


def E(cx, cy, rx, ry, fill, stroke=None, sw=0, extra=''):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}"{st} {extra}/>'


def L(x1, y1, x2, y2, stroke=None, sw=None, extra=''):
    st = (f' stroke="{stroke}"' if stroke else '') + (f' stroke-width="{sw}"' if sw else '')
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"{st} stroke-linecap="round" {extra}/>'


def P(d, stroke=None, sw=0, fill='none', extra=''):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    return f'<path d="{d}" fill="{fill}"{st} stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def PG(pts, fill, stroke=None, sw=0, extra=''):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    p = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    return f'<polygon points="{p}" fill="{fill}"{st} stroke-linejoin="round" {extra}/>'


def T(s, x, y, size=40, fill=CREAM, anchor='start', font=MONO, weight='bold', extra=''):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" {extra}>{esc(s)}</text>')


def G(inner, x=0, y=0, s=1, rot=0, extra=''):
    return f'<g transform="translate({x},{y}) rotate({rot}) scale({s})" {extra}>{inner}</g>'


def CAP(s):
    return s if CAPTIONS else ''


GLOW = 'filter="url(#glow)"'
BIGGLOW = 'filter="url(#bigglow)"'

DEFS = f'''<defs>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a2c"/><stop offset=".5" stop-color="#1c1a5c"/><stop offset=".8" stop-color="#5a2f86"/><stop offset="1" stop-color="#ff8a5c"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060616"/><stop offset="1" stop-color="#17174a"/></linearGradient>
<linearGradient id="sim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1040"/><stop offset=".52" stop-color="#27308a"/><stop offset=".521" stop-color="#0b0d30"/><stop offset="1" stop-color="#141a52"/></linearGradient>
<linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0d0c"/><stop offset="1" stop-color="#3a1c12"/></linearGradient>
<linearGradient id="sunrise" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f3c"/><stop offset=".6" stop-color="#ffd05a"/><stop offset="1" stop-color="#fff0a8"/></linearGradient>
<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{ORG}" stop-opacity=".55"/><stop offset="1" stop-color="{ORG}" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
<radialGradient id="globe" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#2a3aa0"/><stop offset="1" stop-color="#0c0c3a"/></radialGradient>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="bigglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4"/><feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.085"/></filter>
<pattern id="halftone" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="3.2" fill="#ffffff" opacity=".07"/></pattern>
<pattern id="scan" width="4" height="6" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".28"/></pattern>
<pattern id="gridpat" width="38" height="38" patternUnits="userSpaceOnUse"><rect width="38" height="38" fill="#0b3a22"/><path d="M0,0H38M0,0V38" stroke="{GREEN}" stroke-width="3"/></pattern>
<pattern id="plank" width="320" height="90" patternUnits="userSpaceOnUse"><path d="M0,0H320M0,45H320M90,0V45M240,45V90" stroke="#000" stroke-opacity=".28" stroke-width="3"/></pattern>
</defs>'''


def page(body, vignette=True):
    v = R(0, 0, W, H, 'url(#vig)') if vignette else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{DEFS}'
            f'{body}{v}<rect width="{W}" height="{H}" filter="url(#grain)"/></svg>')


# ---------------------------------------------------------------- characters

def robot(x, y, s=1.0, rot=0, look=(0, 0), dead=False, off=False, clean=False):
    """Front view, origin at the ground under the centre. About 320 wide, 170 tall."""
    o = E(0, 4, 175, 13, '#000', extra='opacity=".35"')
    for wx in (-160, 114):
        o += R(wx, -88, 46, 88, '#0b0b1e', 16, CYAN, 4)
        for i in range(4):
            o += L(wx + 9, -72 + i * 18, wx + 37, -72 + i * 18, CYAN, 3, 'opacity=".5"')
    o += R(-118, -114, 236, 86, SLATE, 20, CYAN, 5)
    o += R(-98, -48, 196, 10, '#15152f', 5)
    o += R(30, -168, 84, 56, '#15152f', 6, MAG, 4) + E(72, -168, 42, 11, '#23234f', MAG, 4)
    o += R(30, -146, 84, 9, ORG, 0, extra=GLOW)
    o += R(-102, -144, 106, 32, CREAM, 4, '#b79f7c', 2)
    for i in range(9):
        for j in range(2):
            o += Ci(-92 + i * 11, -134 + j * 12, 2, '#8a7350')
    if dead:
        o += Ci(-8, -72, 27, '#e8e8f2', INK, 3)
        o += L(-20, -84, 4, -60, INK, 6) + L(4, -84, -20, -60, INK, 6)
    elif off:
        o += Ci(-8, -72, 27, '#4d5280', INK, 3) + Ci(-8, -72, 11, '#2a2d55')
    else:
        o += Ci(-8, -72, 27, '#ffffff', INK, 3) + Ci(-8 + look[0] * 10, -72 + look[1] * 10, 12, INK)
        o += Ci(-4 + look[0] * 10, -77 + look[1] * 10, 4, '#fff')
    o += Ci(84, -84, 6, RED if (dead or off) else GREEN, extra='' if off else GLOW)
    if not clean:
        o += P('M-84,-132 C-70,-212 14,-204 48,-160', RED, 5)
        o += P('M-52,-130 C-40,-190 -150,-176 -136,-96', YEL, 5)
        o += P('M-22,-130 C0,-98 56,-96 70,-112', GREEN, 5)
        o += P('M-70,-120 C-110,-70 -60,-40 -30,-52', CYAN, 5)
        o += G(R(-36, -11, 72, 22, TAPE, 2, '#8d90a0', 2), -110, -104, 1, -20)
        o += G(R(-30, -10, 60, 20, TAPE, 2, '#8d90a0', 2), 78, -70, 1, 14)
    return G(o, x, y, s, rot)


def robot_top(x, y, s=1.0, rot=0, ghost=False):
    """Top-down view, facing up (-y)."""
    if ghost:
        a = f'stroke="{CYAN}" stroke-width="4" stroke-dasharray="12 9" fill="none" opacity=".85"'
        o = (f'<rect x="-92" y="-34" width="24" height="68" rx="8" {a}/><rect x="68" y="-34" width="24" height="68" rx="8" {a}/>'
             f'<circle r="70" {a}/><circle cy="10" r="26" {a}/><circle cy="-46" r="14" {a}/>')
        return G(o, x, y, s, rot)
    o = Ci(6, 8, 74, '#000', extra='opacity=".35"')
    o += R(-94, -36, 26, 72, '#0b0b1e', 8, CYAN, 3) + R(68, -36, 26, 72, '#0b0b1e', 8, CYAN, 3)
    o += Ci(0, 0, 70, SLATE, CYAN, 5)
    o += R(-48, 24, 60, 26, CREAM, 3)
    o += Ci(0, 4, 26, '#15152f', MAG, 4) + Ci(0, 4, 9, ORG, extra=GLOW)
    o += Ci(0, -46, 15, '#fff', INK, 3) + Ci(0, -50, 7, INK)
    o += P('M-30,34 C-60,10 -50,-30 -22,-40', RED, 4) + P('M-10,40 C30,60 50,20 26,4', YEL, 4)
    o += G(R(-26, -9, 52, 18, TAPE, 2, '#8d90a0', 2), 44, -34, 1, 40)
    return G(o, x, y, s, rot)


def mouse(x, y, s=1.0, rot=0, dead=False):
    o = R(-36, -22, 14, 44, '#0b0b1e', 5, CYAN, 2) + R(22, -22, 14, 44, '#0b0b1e', 5, CYAN, 2)
    o += R(-26, -40, 52, 80, SLATE, 14, CYAN, 4)
    o += Ci(-14, -32, 6, ORG, extra=GLOW) + Ci(14, -32, 6, ORG, extra=GLOW)
    o += R(-14, -8, 28, 22, CREAM, 3)
    if dead:
        o += L(-8, -2, 8, 10, INK, 4) + L(8, -2, -8, 10, INK, 4)
    return G(o, x, y, s, rot)


def engineer(x, y, s=1.0, mood='tired'):
    """Bust, origin at the bottom centre."""
    o = E(0, -268, 106, 114, '#1b1e52', MAG, 4)
    o += P('M-195,0 C-195,-125 -140,-192 -62,-208 L62,-208 C140,-192 195,-125 195,0 Z', MAG, 5, '#262a66')
    o += R(-26, -228, 52, 44, '#8f5a3a')
    o += E(0, -268, 74, 84, SKIN)
    o += P('M-80,-284 C-96,-372 -34,-386 -12,-364 C0,-398 62,-384 62,-352 C96,-350 90,-300 80,-282 '
           'C62,-322 22,-334 -20,-324 C-52,-318 -68,-304 -80,-284 Z', None, 0, '#120e1c')
    o += P('M-40,-360 L-52,-392 M10,-372 L18,-402 M52,-352 L76,-372', '#120e1c', 9)
    dx = 6 if mood == 'sly' else 0
    for ex in (-29, 29):
        o += E(ex, -262, 14, 8, '#fff') + Ci(ex + dx, -261, 5.5, INK)
        o += P(f'M{ex-16},-268 Q{ex},-276 {ex+16},-268', '#120e1c', 4)
        o += P(f'M{ex-13},-248 Q{ex},-241 {ex+13},-248', '#7a4a30', 3)
    if mood == 'sly':
        o += P('M-46,-286 L-14,-282', '#120e1c', 6) + P('M12,-292 L46,-298', '#120e1c', 6)
        o += P('M-18,-218 Q10,-206 30,-226', '#5a2a1a', 5)
    else:
        o += P('M-46,-284 L-14,-286', '#120e1c', 6) + P('M14,-286 L46,-284', '#120e1c', 6)
        o += P('M-16,-218 L16,-218', '#5a2a1a', 5)
    o += L(-20, -200, -26, -118, CREAM, 4) + L(20, -200, 26, -128, CREAM, 4)
    o += P('M-80,-40 Q0,-70 80,-40', '#1b1e52', 5)
    return G(o, x, y, s)


def ai(x, y, s=1.0, mood='calm'):
    o = P('M-60,70 L-96,128 L-10,78 Z', None, 0, ORG)
    o += R(-112, -82, 224, 164, ORG, 62)
    if mood == 'sweet':
        o += P('M-58,-8 Q-40,-30 -22,-8', '#3a1a05', 9) + P('M22,-8 Q40,-30 58,-8', '#3a1a05', 9)
        o += P('M-34,26 Q0,62 34,26', '#3a1a05', 9)
        o += E(-70, 22, 16, 9, '#ff6a5c', extra='opacity=".6"') + E(70, 22, 16, 9, '#ff6a5c', extra='opacity=".6"')
    else:
        o += E(-40, -10, 12, 19, '#3a1a05') + E(40, -10, 12, 19, '#3a1a05')
        o += P('M-26,34 Q0,50 26,34', '#3a1a05', 8)
    return G(o, x, y, s, 0, GLOW)


def laptop(x, y, w=420, h=270, screen=''):
    """Origin at the bottom centre of the base. Screen content is drawn in a w-24 by h-24 box."""
    o = PG([(-w / 2 - 44, 0), (w / 2 + 44, 0), (w / 2 + 12, -24), (-w / 2 - 12, -24)], '#3a3d6e', '#8f93c9', 3)
    o += R(-w / 2, -24 - h, w, h, '#0a0a1c', 12, '#8f93c9', 4)
    cid = uid()
    o += f'<clipPath id="{cid}"><rect x="0" y="0" width="{w-24}" height="{h-24}" rx="4"/></clipPath>'
    o += G(R(0, 0, w - 24, h - 24, '#14143c') + screen, -w / 2 + 12, -h - 12, 1, 0, f'clip-path="url(#{cid})"')
    return G(o, x, y)


def skyline(base, seed=1, x0=0, x1=W, hmin=70, hmax=300, fill='#0a0a22', lit=0.22, win=YEL):
    r = random.Random(seed)
    o, roofs, x = '', [], x0
    while x < x1:
        w = r.randint(60, 150)
        h = r.randint(hmin, hmax)
        o += R(x, base - h, w, h + 4, fill)
        for cx in range(int(w // 24)):
            for cy in range(int(h // 28)):
                if r.random() < lit:
                    o += R(x + 8 + cx * 24, base - h + 12 + cy * 28, 10, 13, win, extra='opacity=".85"')
        roofs.append((x, w, base - h))
        x += w + r.randint(0, 10)
    return o, roofs


def stars(seed, n=90, y1=600, x0=0, x1=W):
    r = random.Random(seed)
    return ''.join(Ci(r.uniform(x0, x1), r.uniform(0, y1), r.choice([1.2, 1.6, 2.4]), '#fff',
                      extra=f'opacity="{r.uniform(.3, .9):.2f}"') for _ in range(n))


def grid_floor(x0, x1, hy, y1, vx, col, op=0.7, n=26, rows=9):
    cid = uid()
    o = (f'<clipPath id="{cid}"><rect x="{x0}" y="{hy}" width="{x1-x0}" height="{y1-hy}"/></clipPath>'
         f'<g clip-path="url(#{cid})" stroke="{col}" stroke-width="2.5" opacity="{op}">')
    span = (x1 - x0) * 4
    for i in range(n + 1):
        o += L(vx, hy, vx - span / 2 + span * i / n, y1)
    for j in range(1, rows + 1):
        yy = hy + (y1 - hy) * (j / rows) ** 2.2
        o += L(x0, yy, x1, yy)
    return o + '</g>'


def chat(x, y, s, color, align='l', size=34):
    w, h = len(s) * size * 0.605 + 56, size + 38
    xx = x if align == 'l' else x - w
    return R(xx, y, w, h, '#0a0a1c', h / 2, color, 3, 'opacity=".94"') + T(s, xx + 28, y + h / 2 + size * 0.34, size, color)


def smoke(x, y, s=1.0):
    o = ''
    for dx, dy, r in ((0, 0, 26), (22, -34, 34), (-14, -74, 42), (30, -122, 50)):
        o += Ci(dx, dy, r, '#9a9cb8', extra='opacity=".45"')
    return G(o, x, y, s)


def clip(inner, x, y, w, h):
    cid = uid()
    return f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath><g clip-path="url(#{cid})">{inner}</g>'


# ---------------------------------------------------------------- scenes

def room(outro=False):
    o = R(0, 0, W, H, 'url(#night)')
    sk, _ = skyline(470, 11, 90, 520, 40, 170, '#05051a', 0.12)
    o += clip(R(90, 100, 430, 370, 'url(#dusk)') + stars(3, 30, 300, 90, 520) + Ci(420, 190, 34, CREAM, extra=GLOW) + sk, 90, 100, 430, 370)
    o += R(90, 100, 430, 370, 'none', 0, '#3b3f7a', 12) + L(305, 100, 305, 470, '#3b3f7a', 8) + L(90, 285, 520, 285, '#3b3f7a', 8)
    o += E(1210, 640, 760, 520, 'url(#lamp)')
    o += engineer(700, 880, 1.55, 'sly' if outro else 'tired')
    o += R(0, 800, W, 280, '#1a1538') + R(0, 800, W, 10, '#3b2f6e')
    if outro:
        scr = R(0, 0, 500, 44, '#23265a') + R(10, 8, 150, 36, '#14143c', 8) + Ci(30, 26, 8, ORG, extra='opacity=".5"')
        scr += T('Claude', 46, 33, 20, '#7d82b8') + R(170, 4, 170, 40, '#f3f3fa', 8) + T('New Tab', 190, 32, 20, INK)
        scr += R(0, 44, 500, 280, '#f3f3fa') + R(70, 130, 360, 50, '#fff', 25, '#b9bcd6', 3) + R(92, 144, 3, 24, INK)
        scr += PG([(300, 20), (300, 52), (309, 44), (316, 58), (322, 55), (315, 42), (326, 42)], INK, '#fff', 2)
    else:
        scr = ai(248, 150, 0.95) + R(40, 268, 300, 12, '#2a2f66', 6) + R(40, 290, 200, 12, '#2a2f66', 6)
    o += laptop(1210, 900, 520, 340, scr)
    o += G(PG([(-34, -90), (34, -90), (26, 0), (-26, 0)], '#c98a4a', CREAM, 4) + E(0, -90, 34, 8, '#8a5226', CREAM, 3), 880, 930)
    if outro:
        o += robot(1650, 950, 0.95, 9, dead=True)
        o += G(R(-70, -40, 140, 80, '#0a0a1c', 12, RED, 6) + R(70, -16, 14, 32, RED, 4) + R(-58, -28, 14, 56, RED, 3)
               + T('3%', 20, 14, 40, RED, 'middle'), 1650, 690, 1, 0, GLOW)
        o += CAP(chat(760, 90, 'Your battery is at 3%.', ORG, 'l', 40) + chat(1840, 200, 'Hey ChatGPT?', CREAM, 'r', 40))
    else:
        o += robot(1650, 950, 0.95, 0, off=True)
        o += CAP(chat(1840, 80, 'Hey Claude? Can you debug my robot?', CREAM, 'r')
                 + chat(760, 172, 'Is it the real one or the simulated one?', ORG, 'l')
                 + chat(1840, 264, '...Define "real."', CREAM, 'r'))
    return o


def s01():
    return room(False)


def s02():
    o = R(0, 0, W, H, 'url(#dusk)') + stars(7, 140, 620) + Ci(1560, 190, 62, CREAM, extra=BIGGLOW)
    sk2, _ = skyline(900, 5, 0, W, 120, 300, '#15154a', 0.05, '#8f93c9')
    sk, _ = skyline(1000, 2, 0, W, 120, 420, '#07071c', 0.07)
    o += sk2 + sk + R(0, 1000, W, 80, '#07071c')
    o += T('z', 1330, 520, 44, '#8f93c9') + T('z', 1366, 478, 58, '#8f93c9') + T('Z', 1412, 426, 76, '#8f93c9')
    for xx in (0, 640, 1280, 1900):
        o += R(xx - 12, 0, 32, H, '#0b0b24')
    o += R(0, 0, W, 26, '#0b0b24') + R(0, 610, W, 22, '#0b0b24')
    # occupancy grid map
    r = random.Random(9)
    n, cs, m = 13, 42, ''
    for i in range(n):
        for j in range(n):
            edge = i in (0, n - 1) or j in (0, n - 1)
            wall = edge or (i == 6 and j < 8) or (j == 8 and 3 < i < 10 and i != 8)
            unk = (i + j > 19) or r.random() < 0.05
            col = '#3d426f' if unk else ('#0b0b1e' if wall else CREAM)
            m += R(i * cs, j * cs, cs - 3, cs - 3, col, 3)
    m += P(f'M{2.5*cs},{10.5*cs} L{2.5*cs},{3*cs} L{9.5*cs},{3*cs} L{9.5*cs},{6*cs}', GREEN, 7, extra=f'stroke-dasharray="4 16" {GLOW}')
    m += Ci(2.5 * cs, 10.5 * cs, 13, CYAN, extra=GLOW) + Ci(9.5 * cs, 6 * cs, 13, MAG, extra=GLOW)
    o += G(R(-16, -16, n * cs + 29, n * cs + 29, '#0a0a1c', 10, CYAN, 4, GLOW) + m, 1230, 330, 1, -7)
    # terminal
    t = R(0, 0, 1040, 470, '#08081a', 18, CYAN, 4, 'opacity=".96"') + R(0, 0, 1040, 52, '#1a1c4a', 18)
    t += Ci(34, 26, 9, RED) + Ci(64, 26, 9, YEL) + Ci(94, 26, 9, GREEN)
    lines = [('$ ros2 launch rino_bot nav2.launch.py', CREAM), ('[INFO] [map_server]: map loaded', GREEN),
             ('[INFO] [planner]: plan found', GREEN), ("[INFO] [slam]: I'm here (2.1, 0.4)", CYAN),
             ('[WARN] [wheel]: no', ORG), ('[WARN] [wheel]: no', ORG)]
    for i, (s, c) in enumerate(lines):
        t += T(s, 34, 118 + i * 56, 34, c)
    t += R(34, 414, 20, 38, CREAM)
    o += G(t, 90, 520)
    return o


def s03():
    o = R(0, 0, W, H, '#15153f')
    for xx in range(0, W, 120):
        o += L(xx, 0, xx, H, '#20205a', 3)
    for yy in range(0, H, 120):
        o += L(0, yy, W, yy, '#20205a', 3)
    o += R(1720, 0, 200, H, SLATE) + R(0, 950, W, 130, SLATE)
    o += L(1720, 0, 1720, 950, MAG, 8, GLOW) + L(0, 950, 1720, 950, MAG, 8, GLOW)
    o += P('M860,520 C700,470 480,420 330,270', GREEN, 10, extra=f'stroke-dasharray="2 28" {GLOW}')
    o += P('M860,520 C1040,520 1100,700 1300,690 S1500,760 1596,832', ORG, 8, extra='stroke-dasharray="26 18" opacity=".9"')
    o += G(L(0, 0, 0, -130, CREAM, 8) + PG([(0, -130), (96, -104), (0, -74)], MAG, extra=GLOW) + E(0, 2, 30, 10, GREEN, extra=GLOW), 320, 262)
    o += T('GOAL', 250, 110, 44, MAG)
    o += robot_top(860, 520, 1.3, -62, ghost=True)
    o += robot_top(1608, 842, 1.3, 135)
    for a in range(0, 360, 45):
        o += L(1680 + 34 * math.cos(math.radians(a)), 912 + 34 * math.sin(math.radians(a)),
               1680 + 62 * math.cos(math.radians(a)), 912 + 62 * math.sin(math.radians(a)), YEL, 7)
    o += CAP(chat(720, 330, "SLAM: I'm here", CYAN, 'l', 44) + chat(1650, 620, 'Wheel: no', ORG, 'r', 44))
    return o


def s04():
    o = R(0, 0, W, H, 'url(#night)') + stars(21, 60, 500)
    for cx, cy, rx, ry in ((1180, 250, 420, 190), (1560, 380, 330, 200), (960, 480, 300, 170), (1380, 560, 380, 170)):
        o += E(cx, cy, rx, ry, '#17265e', extra='opacity=".8"')
    nodes = {'map': (1290, 130), 'odom': (1290, 300), 'base_link': (1290, 480), 'laser': (930, 720),
             'camera_link': (1190, 760), 'imu_link': (1450, 760), 'wheel_left': (1700, 690), 'base_footprint': (1690, 330)}
    links = [('map', 'odom', 1), ('odom', 'base_link', 1), ('base_link', 'camera_link', 1), ('base_link', 'imu_link', 1),
             ('base_link', 'wheel_left', 1), ('base_link', 'laser', 0), ('odom', 'base_footprint', 0)]
    for a, b, ok in links:
        (x1, y1), (x2, y2) = nodes[a], nodes[b]
        d = f'M{x1},{y1} C{x1},{(y1+y2)/2+40} {x2},{(y1+y2)/2-60} {x2},{y2}'
        o += P(d, '#6a45b8', 18) if ok else P(d, RED, 10, extra=f'stroke-dasharray="6 26" {GLOW}')
    r = random.Random(4)
    for name, (nx, ny) in nodes.items():
        for k in range(3):
            xx = nx - 60 + k * 60 + r.randint(-12, 12)
            ln = r.randint(70, 190)
            o += P(f'M{xx},{ny+24} q{r.randint(-14,14)},{ln/2} 0,{ln}', '#6a45b8', 5, extra='opacity=".6"')
    for name, (nx, ny) in nodes.items():
        bad = name in ('laser', 'base_footprint')
        w = len(name) * 21 + 50
        o += R(nx - w / 2, ny - 32, w, 64, '#0a0a1c', 32, RED if bad else CYAN, 4, GLOW)
        o += T(name, nx, ny + 12, 34, RED if bad else CREAM, 'middle')
    o += T('?', 1050, 610, 90, RED, 'middle', extra=GLOW) + T('??', 1530, 280, 70, RED, 'middle', extra=GLOW)
    o += ai(460, 560, 2.5, 'sweet')
    o += G(P('M0,30 C-70,-30 -30,-80 0,-40 C30,-80 70,-30 0,30 Z', None, 0, MAG), 760, 300, 1.3, 14, GLOW)
    return o


def sim_half():
    o = R(0, 0, 960, H, 'url(#sim)') + Ci(760, 170, 80, '#3a48b8', extra='opacity=".5"')
    o += grid_floor(0, 960, 562, H, 480, CYAN, 0.6)
    o += P('M470,1080 C470,930 250,860 400,740 S600,640 492,566', GREEN, 16, extra=GLOW)
    o += Ci(492, 566, 12, GREEN, extra=GLOW)
    o += T('real time factor: 1.00', 40, 1040, 26, CYAN, extra='opacity=".7"')
    o += robot(470, 960, 1.35, 0, look=(0, -0.4), clean=True)
    return clip(o, 0, 0, 960, H)


def real_half(flipped=False):
    o = R(960, 0, 960, H, 'url(#warm)')
    o += PG([(1380, 170), (1500, 170), (1900, 800), (980, 800)], ORG, extra='opacity=".13"')
    if not flipped:
        o += L(1440, 0, 1440, 110, '#000', 6) + PG([(1400, 110), (1480, 110), (1540, 180), (1340, 180)], '#15152f', ORG, 4)
        o += E(1440, 182, 60, 10, YEL, extra=GLOW)
    o += R(960, 790, 960, 290, WOOD) + R(960, 790, 960, 290, 'url(#plank)') + R(960, 790, 960, 12, '#9a6a3e')
    if flipped:
        o += smoke(1470, 730, 1.2) + robot(1440, 820, 1.35, 172, dead=True)
        o += P('M1130,900 C1200,850 1260,960 1330,900', RED, 7) + P('M1580,930 C1650,880 1700,980 1790,920', YEL, 7)
        o += G(R(-70, -18, 140, 36, TAPE, 3, '#8d90a0', 3), 1180, 990, 1, -12) + Ci(1700, 1010, 12, TAPE) + Ci(1090, 860, 10, TAPE)
    else:
        for i, (rx, ry) in enumerate(((330, 62), (270, 48), (210, 36))):
            o += E(1440, 800 + i * 50, rx, ry, 'none', ORG if i % 2 == 0 else CREAM, 7, 'stroke-dasharray="150 70" opacity=".85"')
        o += robot(1440, 950, 1.35, -13, look=(0.9, -0.5))
        o += P('M1100,640 C1150,560 1230,640 1210,700', RED, 7) + P('M1700,600 C1780,560 1800,660 1740,700', YEL, 7)
        o += P('M1150,880 C1090,900 1080,960 1130,980', GREEN, 7)
        o += G(R(-50, -14, 100, 28, TAPE, 3, '#8d90a0', 3), 1760, 820, 1, 30) + Ci(1090, 780, 11, TAPE) + Ci(1810, 720, 9, TAPE)
        for sx, sy in ((1300, 590), (1440, 540), (1590, 600)):
            o += T('✦', sx, sy, 60, YEL, 'middle', extra=GLOW)
    return clip(o, 960, 0, 960, H)


def divider():
    pts, y, k = [], 0, 0
    while y <= H:
        pts.append((960 + (16 if k % 2 else -16), y))
        y += 60
        k += 1
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts)
    return P(d, MAG, 10, extra=GLOW) + P(d, '#fff', 3)


def s05():
    o = sim_half() + real_half() + divider()
    o += CAP(T('IN GAZEBO', 480, 350, 76, CYAN, 'middle', extra=GLOW) + T('ON THE TABLE', 1440, 350, 76, ORG, 'middle', extra=GLOW))
    return o


def s06():
    o = R(0, 0, W, H, 'url(#dusk)') + stars(31, 120, 520)
    sk2, _ = skyline(1000, 15, 0, W, 150, 330, '#2a1f6a', 0.0)
    sk, roofs = skyline(1080, 8, 0, W, 90, 250, '#07071c', 0.3)
    o += sk2
    o += R(420, 620, 22, 460, '#0b0b24') + R(1480, 620, 22, 460, '#0b0b24')
    o += R(210, 230, 1500, 400, '#0a0a22', 36, extra='opacity=".75"') + R(210, 230, 1500, 400, 'none', 36, CYAN, 8, GLOW)
    o += CAP(T('GAZEBO', 960, 540, 320, 'none', 'middle', extra=f'stroke="{MAG}" stroke-width="14" {GLOW}')
             + T('GAZEBO', 960, 540, 320, 'none', 'middle', extra='stroke="#fff" stroke-width="4"'))
    o += sk
    for i, (x, w, top) in enumerate(roofs):
        if w > 84:
            o += robot(x + w / 2, top, 0.24, 0, look=(0, -0.6), clean=(i % 2 == 0))
    return o


def s07():
    o = R(0, 0, W, H, '#3a2416') + R(0, 0, W, H, 'url(#plank)') + E(900, 500, 1100, 700, 'url(#lamp)', extra='opacity=".5"')
    o += P('M250,-20 C330,150 420,220 520,300', MAG, 26) + P('M800,-20 C760,150 700,230 640,300', MAG, 26)
    c = R(-340, -250, 680, 500, '#000', 30, extra='opacity=".3" transform="translate(14,16)"')
    c += R(-340, -250, 680, 500, CREAM, 30, '#b79f7c', 4) + R(-340, -250, 680, 96, INDIGO, 30) + R(-340, -190, 680, 36, INDIGO)
    c += R(-40, -270, 80, 26, '#3a2416', 13) + T('RINOSCIENTIST', 0, -184, 50, CREAM, 'middle')
    c += clip(R(-300, -120, 220, 270, NAVY) + engineer(-190, 150, 0.62), -300, -120, 220, 270) + R(-300, -120, 220, 270, 'none', 0, INDIGO, 5)
    c += T('MTech · part-time', -50, -76, 30, '#6a5a44', weight='normal')
    if CAPTIONS:
        c += T('Director of', -50, -8, 40, INK) + T('Jumper Wires', -50, 40, 40, MAG)
        c += T('Senior Duct Tape', -50, 106, 36, INK) + T('Architect', -50, 150, 36, MAG)
    else:
        c += R(-50, -40, 330, 20, '#d8c4a4', 10) + R(-50, 10, 250, 20, '#d8c4a4', 10)
    for i in range(34):
        c += R(-300 + i * 17, 186, 5 + (i * 7) % 8, 40, INK)
    o += G(c, 620, 560, 1, -6)
    ph = R(-180, -340, 360, 680, '#000', 46, extra='opacity=".3" transform="translate(14,16)"')
    ph += R(-180, -340, 360, 680, '#0a0a1c', 46, '#8f93c9', 5) + R(-160, -300, 320, 600, '#14143c', 22)
    ph += Ci(-118, -252, 26, ORG) + T('RinoScientist', -80, -258, 24, CREAM) + T('just now', -80, -230, 18, '#8f93c9', weight='normal')
    ph += T('"just shipped" 🚀', -146, -176, 30, CREAM)
    ph += R(-146, -146, 292, 240, NAVY, 14) + robot(0, 76, 0.6) + G(R(-60, -14, 120, 28, TAPE, 3, '#8d90a0', 2), 96, -96, 1, 24)
    ph += T('♥ 3', -146, 144, 28, MAG) + R(-146, 180, 292, 14, '#2a2f66', 7) + R(-146, 206, 200, 14, '#2a2f66', 7)
    o += G(ph, 1440, 520, 1, 8)
    o += G(Ci(0, 0, 120, '#000', extra='opacity=".3" transform="translate(10,12)"') + Ci(0, 0, 120, TAPE, '#8d90a0', 4)
           + Ci(0, 0, 92, 'none', '#a9acba', 3) + Ci(0, 0, 62, '#2a1810', '#8d90a0', 4) + PG([(112, -40), (250, -90), (262, -44), (120, 6)], TAPE, '#8d90a0', 3), 1060, 930)
    for (d, c2, ex, ey, sx, sy) in (('M120,930 C240,820 330,1020 470,930', RED, 470, 930, 120, 930), ('M1020,150 C1100,60 1180,230 1270,120', GREEN, 1270, 120, 1020, 150),
                                    ('M1700,960 C1760,880 1820,1000 1890,930', YEL, 1890, 930, 1700, 960), ('M60,330 C120,260 150,400 220,340', CYAN, 220, 340, 60, 330)):
        o += P(d, c2, 9) + R(ex - 8, ey - 8, 16, 16, '#222', 3) + R(sx - 8, sy - 8, 16, 16, '#222', 3)
    return o


def s08():
    o = R(0, 0, W, H, INDIGO) + R(0, 0, W, H, 'url(#halftone)')
    fills, rots, words, cols = ('#1e2260', '#2c1458', '#0f3350'), (-2.2, 1.6, -1.2), ('CLICK!', 'BUILD!', 'LAUNCH!'), (CYAN, GREEN, ORG)
    inner = []
    k = ''
    for a in range(0, 360, 30):
        k += L(150 * math.cos(math.radians(a)), 150 * math.sin(math.radians(a)), 215 * math.cos(math.radians(a)), 215 * math.sin(math.radians(a)), YEL, 9)
    k += R(-105, -85, 210, 190, '#0b0b1e', 28) + R(-105, -105, 210, 190, SLATE, 28, CYAN, 6) + T('⏎', 0, 20, 110, CREAM, 'middle')
    k += G(R(-38, -330, 76, 330, SKIN, 38, '#5a2a1a', 5) + R(-24, -48, 48, 30, '#e8c4a4', 12), 40, -40, 1, 28)
    inner.append(G(k, 270, 400))
    b = R(-220, -150, 440, 250, '#08081a', 16, GREEN, 4) + T('$ colcon build', -196, -96, 30, CREAM)
    b += R(-196, -60, 392, 44, 'none', 8, GREEN, 4) + R(-190, -54, 380, 32, GREEN, 5, extra=GLOW)
    b += T('[100%] Built target', -196, 40, 30, GREEN) + T('0 errors (probably)', -196, 78, 24, '#8f93c9', weight='normal')
    inner.append(G(b, 270, 400, 1.15))
    f = ''
    for i in range(6):
        f += L(-200 + i * 30, 330 - i * 16, -330 + i * 30, 500 - i * 16, CREAM, 6, 'opacity=".5"')
    fl = PG([(-70, 0), (0, 210), (70, 0)], ORG, extra=GLOW) + PG([(-36, 0), (0, 120), (36, 0)], YEL)
    f += G(fl + robot(0, 0, 1.0, 0, look=(0, -0.9)), 0, 20, 1, 38)
    inner.append(G(f, 250, 360))
    for i in range(3):
        px = 70 + i * 610
        body = R(0, 0, 540, 820, fills[i], 10) + clip(inner[i], 0, 0, 540, 820)
        body += R(0, 0, 540, 820, 'none', 10, CREAM, 12)
        body += CAP(T(words[i], 270, 760, 96, cols[i], 'middle', extra=f'stroke="{INK}" stroke-width="14" paint-order="stroke"'))
        o += G(body, px, 130, 1, rots[i])
    return o


def make_maze(n, seed):
    r = random.Random(seed)
    seen, stack, opened = {(0, n - 1)}, [(0, n - 1)], set()
    while stack:
        x, y = stack[-1]
        nb = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
              if 0 <= x + dx < n and 0 <= y + dy < n and (x + dx, y + dy) not in seen]
        if nb:
            c = r.choice(nb)
            opened.add(frozenset(((x, y), c)))
            seen.add(c)
            stack.append(c)
        else:
            stack.pop()
    return opened


def solve(n, opened, a, b):
    prev, q = {a: None}, [a]
    while q:
        c = q.pop(0)
        if c == b:
            break
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            d = (c[0] + dx, c[1] + dy)
            if d not in prev and frozenset((c, d)) in opened:
                prev[d] = c
                q.append(d)
    path, c = [], b
    while c:
        path.append(c)
        c = prev[c]
    return path[::-1]


def draw_maze(n, opened, x0, y0, cs, col, sw, glow=True):
    o = R(x0, y0, n * cs, n * cs, 'none', 0, col, sw)
    for x in range(n):
        for y in range(n):
            if x < n - 1 and frozenset(((x, y), (x + 1, y))) not in opened:
                o += L(x0 + (x + 1) * cs, y0 + y * cs, x0 + (x + 1) * cs, y0 + (y + 1) * cs, col, sw)
            if y < n - 1 and frozenset(((x, y), (x, y + 1))) not in opened:
                o += L(x0 + x * cs, y0 + (y + 1) * cs, x0 + (x + 1) * cs, y0 + (y + 1) * cs, col, sw)
    return f'<g {GLOW if glow else ""}>{o}</g>'


def s09():
    n, cs, y0 = 8, 100, 170
    mz = make_maze(n, 12)
    goal = (4, 3)
    path = solve(n, mz, (0, n - 1), goal)
    cen = lambda c, x0: (x0 + c[0] * cs + cs / 2, y0 + c[1] * cs + cs / 2)
    # left: simulation
    o = R(0, 0, 960, H, '#0c1040')
    x0 = 80
    gx, gy = cen(goal, x0)
    o += R(gx - 44, gy - 44, 88, 88, MAG, 10, extra=f'opacity=".55" {GLOW}')
    o += draw_maze(n, mz, x0, y0, cs, CYAN, 8)
    o += P('M' + ' L'.join(f'{cen(c, x0)[0]},{cen(c, x0)[1]}' for c in path), GREEN, 12, extra=GLOW)
    a, b = path[-2], path[-1]
    ang = {(1, 0): 90, (-1, 0): -90, (0, 1): 180, (0, -1): 0}[(b[0] - a[0], b[1] - a[1])]
    o += mouse(gx, gy, 0.95, ang)
    # right: real life
    x1 = 1040
    r_ = R(960, 0, 960, H, 'url(#warm)') + R(x1, y0, n * cs, n * cs, '#4a2c1a') + R(x1, y0, n * cs, n * cs, 'url(#plank)')
    r_ += draw_maze(n, mz, x1, y0, cs, '#ffc9a0', 10, glow=False)
    d = (path[1][0] - path[0][0], path[1][1] - path[0][1])
    c = path[0]
    while frozenset((c, (c[0] + d[0], c[1] + d[1]))) in mz:
        c = (c[0] + d[0], c[1] + d[1])
    sx, sy = cen(path[0], x1)
    cx, cy = cen(c, x1)
    hx, hy = cx + d[0] * 14, cy + d[1] * 14
    r_ += P(f'M{sx},{sy} L{cx},{cy}', RED, 10, extra='stroke-dasharray="20 14"')
    ang = {(1, 0): 90, (-1, 0): -90, (0, 1): 180, (0, -1): 0}[d]
    r_ += mouse(hx, hy, 0.95, ang + 17, dead=True)
    ix, iy = cx + d[0] * 52, cy + d[1] * 52
    for k in range(0, 360, 40):
        r_ += L(ix + 16 * math.cos(math.radians(k)), iy + 16 * math.sin(math.radians(k)),
                ix + 46 * math.cos(math.radians(k)), iy + 46 * math.sin(math.radians(k)), YEL, 7)
    r_ += smoke(hx + 30, hy - 30, 0.8)
    o += r_ + divider()
    o += CAP(T('IN GAZEBO', 480, 120, 70, CYAN, 'middle', extra=GLOW) + T('IN THE LAB', 1440, 120, 70, ORG, 'middle', extra=GLOW))
    return o


def person(x, y, s, fill, rim, arms=0):
    o = P('M-120,260 C-120,90 -80,60 -30,50 L30,50 C80,60 120,90 120,260 Z', rim, 4, fill) + Ci(0, 0, 56, fill, rim, 4)
    if arms:
        for sgn in (-1, 1):
            o += P(f'M{sgn*100},110 L{sgn*150},-40 L{sgn*110},-150', fill, 40) + Ci(sgn * 108, -160, 26, fill, rim, 4)
        o += L(-60, -230, -80, -280, YEL, 7) + L(0, -240, 0, -295, YEL, 7) + L(60, -230, 80, -280, YEL, 7)
    return G(o, x, y, s)


def s10():
    o = R(0, 0, W, H, '#11113a') + R(0, 760, W, 320, '#0b0b26')
    o += R(120, 120, 520, 300, '#1b1e52', 8, '#3b3f7a', 6) + P('M170,330 C260,180 330,360 420,230 S560,300 590,190', '#3b3f7a', 6)
    o += E(1060, 520, 760, 520, 'url(#lamp)', extra='opacity=".9"')
    scr = R(0, 0, 700, 420, '#0c1040') + grid_floor(0, 700, 180, 420, 338, CYAN, 0.6, 20, 7)
    scr += P('M338,420 C338,330 200,300 300,240 S420,210 350,184', GREEN, 10, extra=GLOW) + robot(338, 380, 0.5, clean=True)
    scr += R(150, 40, 376, 70, '#08081a', 12, GREEN, 4) + T('GOAL REACHED', 338, 90, 42, GREEN, 'middle')
    o += R(600, 770, 920, 40, '#2a2452') + laptop(1060, 780, 700, 440, scr)
    for x, y, s, f in ((420, 640, 0.8, '#151548'), (1700, 650, 0.8, '#1a1450')):
        o += person(x, y, s, f, MAG)
    o += robot(210, 870, 0.9, 180, dead=True) + smoke(200, 830, 0.9)
    o += E(210, 1050, 190, 16, '#000', extra='opacity=".4"')
    cols = ('#0a0a24', '#12123c', '#0d0d2e', '#161046', '#0a0a24', '#12123c')
    for i, x in enumerate((560, 800, 1050, 1300, 1550, 1790)):
        o += person(x, 860 + (i % 2) * 40, 1.15, cols[i], CYAN if i % 2 else MAG, arms=(i % 2 == 0) or i == 3)
    return o


def s11():
    o = R(0, 0, W, H, '#151d1a') + R(330, 150, 1260, 520, '#24332d')
    o += PG([(0, 0), (330, 150), (330, 670), (0, 1080)], '#1b2622') + PG([(W, 0), (1590, 150), (1590, 670), (W, 1080)], '#1b2622')
    o += PG([(330, 670), (1590, 670), (W, 1080), (0, 1080)], '#2c3c35') + PG([(0, 0), (W, 0), (1590, 150), (330, 150)], '#101714')
    o += R(820, 220, 280, 190, '#1b2622', 4, '#3c5248', 6) + R(1320, 240, 150, 430, '#1b2622', 0, '#3c5248', 6) + Ci(1345, 460, 9, '#3c5248')
    o += engineer(650, 800, 1.15)
    o += PG([(430, 760), (1490, 760), (1640, 900), (280, 900)], '#4a5f55', '#6f8a7d', 4) + R(280, 900, 1360, 26, '#33443c')
    o += R(340, 926, 30, 154, '#33443c') + R(1550, 926, 30, 154, '#33443c')
    o += laptop(1250, 850, 330, 220, ai(153, 98, 0.62))
    cert = R(-100, -150, 200, 150, '#8a6a2a', 4) + R(-88, -138, 176, 126, CREAM) + T('CERTIFICATE', 0, -104, 20, INK, 'middle')
    cert += R(-60, -90, 120, 7, '#b79f7c') + R(-44, -74, 88, 7, '#b79f7c') + Ci(52, -40, 17, ORG) + R(-70, -48, 70, 7, '#b79f7c')
    o += G(cert, 900, 850, 1.1, -3)
    o += R(0, 0, W, H, '#2ad08a', extra='opacity=".13"') + R(0, 0, W, H, 'url(#scan)')
    o += T('CAM 03  INTERVIEW RM', 60, 90, 40, '#d8ffe8') + Ci(1640, 76, 16, RED, extra=GLOW) + T('REC', 1672, 92, 44, '#d8ffe8')
    o += T('2026-11-14  00:02:17', 60, 142, 32, '#d8ffe8')
    o += CAP(R(330, 962, 1260, 78, '#000', 6, extra='opacity=".72"') + T('"I have a SolidWorks cert and a dream."', 960, 1014, 46, '#fff', 'middle'))
    return o


def drummer(x, y, jump, col, col2):
    o = E(0, 0, 110, 14, '#000', extra='opacity=".28"')
    b = P('M-18,-150 L-56,-92 L-34,-22', '#fff7e6', 22) + P('M18,-150 L60,-100 L44,-30', '#fff7e6', 22)
    b += R(-36, -268, 72, 128, col, 22) + P('M-36,-230 L36,-176', col2, 12)
    b += P('M-34,-250 L-104,-330', SKIN, 16) + P('M34,-250 L104,-330', SKIN, 16)
    b += L(-104, -330, -52, -398, '#3a2010', 8) + L(104, -330, 60, -404, '#3a2010', 8)
    b += Ci(0, -300, 32, SKIN) + P('M-34,-306 C-34,-356 34,-356 34,-306 Z', None, 0, col2) + Ci(22, -340, 12, col)
    d = R(-92, -56, 184, 112, '#8a4520', 34, '#2a1206', 5) + E(-92, 0, 15, 56, CREAM, '#2a1206', 4) + E(92, 0, 15, 56, CREAM, '#2a1206', 4)
    d += P('M-78,-50 L-52,50 L-26,-50 L0,50 L26,-50 L52,50 L78,-50', CREAM, 4)
    b += G(d, 0, -160)
    return G(o + G(b, 0, -jump), x, y)


def flag(x, y, w, h):
    def band(t0, t1, col):
        top = [(i * w / 20, t0 * h + 26 * math.sin(i / 20 * 2 * math.pi * 1.2) * (0.3 + i / 26)) for i in range(21)]
        bot = [(i * w / 20, t1 * h + 26 * math.sin(i / 20 * 2 * math.pi * 1.2) * (0.3 + i / 26)) for i in range(20, -1, -1)]
        return PG(top + bot, col)
    return G(R(-14, -40, 16, 900, '#3a2010', 6) + Ci(-6, -46, 16, YEL) + band(0, 0.5, '#ffd100') + band(0.5, 1, '#e31b23'), x, y)


def s12():
    o = R(0, 0, W, H, 'url(#sunrise)')
    for a in range(-80, 81, 20):
        an = math.radians(a - 90)
        o += PG([(960, 700), (960 + 1500 * math.cos(an - 0.05), 700 + 1500 * math.sin(an - 0.05)),
                 (960 + 1500 * math.cos(an + 0.05), 700 + 1500 * math.sin(an + 0.05))], '#fff', extra='opacity=".16"')
    o += Ci(960, 700, 250, '#fff6c0', extra=BIGGLOW)
    o += P('M0,720 C300,640 520,700 800,690 S1400,640 1920,710 L1920,800 L0,800 Z', None, 0, '#5f9a4a')
    o += R(0, 760, W, 320, '#3f7d34') + R(0, 900, W, 180, '#2f6a2a')
    r = random.Random(6)

    def cane(xa, xb, base, hh, col, sw, step):
        s = ''
        xx = xa
        while xx < xb:
            lean, h2 = r.randint(-18, 18), hh + r.randint(-30, 40)
            s += L(xx, base, xx + lean, base - h2, col, sw)
            for k in range(3):
                yy = base - h2 * (0.55 + k * 0.17)
                s += P(f'M{xx+lean*0.7},{yy} q{r.choice([-1,1])*(40+k*8)},-34 {r.choice([-1,1])*(70+k*10)},14', col, sw * 0.7)
            xx += step + r.randint(-6, 8)
        return s
    o += cane(0, W, 800, 110, '#3f8a3a', 5, 26)
    o += flag(230, 170, 420, 260)
    o += drummer(680, 930, 70, '#e31b23', '#ffd100') + drummer(910, 930, 150, '#ffd100', '#e31b23') + drummer(1140, 930, 50, '#e31b23', '#ffd100')
    bull = ''.join(R(xx, -60, 18, 60, '#e8d8bc', 6) for xx in (-80, -50, 46, 72))
    bull += R(-96, -140, 196, 90, '#f3e6cf', 40) + E(-52, -142, 36, 24, '#f3e6cf') + E(-122, -116, 36, 28, '#f3e6cf')
    bull += P('M-136,-138 C-150,-176 -128,-190 -118,-196', '#3a2010', 8) + P('M-112,-140 C-106,-176 -86,-184 -80,-190', '#3a2010', 8)
    bull += Ci(-134, -118, 5, INK) + P('M100,-120 C130,-110 126,-70 118,-50', '#e8d8bc', 6)
    cart = L(-250, -112, -30, -112, '#3a2010', 10) + R(-70, -156, 250, 26, WOOD, 4, '#3a2010', 4)
    cart += L(-60, -156, -60, -200, '#3a2010', 8) + L(170, -156, 170, -200, '#3a2010', 8) + L(-60, -200, 170, -200, '#3a2010', 8)
    cart += robot(56, -156, 0.5, 0, look=(-0.8, -0.3))
    cart += Ci(56, -74, 74, 'none', '#3a2010', 14) + ''.join(L(56, -74, 56 + 70 * math.cos(math.radians(a)), -74 + 70 * math.sin(math.radians(a)), '#3a2010', 6) for a in range(0, 360, 45)) + Ci(56, -74, 12, '#3a2010')
    o += G(E(-60, 0, 330, 16, '#000', extra='opacity=".25"') + G(bull, -300, 0) + cart, 1650, 1010, 0.95)
    o += cane(-20, 330, 1090, 330, '#14401a', 12, 46) + cane(1820, 1940, 1090, 250, '#14401a', 12, 46)
    o += CAP(T('ನಾನು ಕನ್ನಡಿಗ!', 1200, 240, 150, '#c8102e', 'middle', KAN, extra='stroke="#fff6c0" stroke-width="12" paint-order="stroke"'))
    return o


INDIA = [(0, -200), (40, -150), (30, -110), (90, -80), (150, -60), (230, -70), (250, -40), (210, -20), (190, 10), (150, -10),
         (140, 30), (90, 90), (60, 150), (40, 210), (20, 260), (0, 210), (-30, 130), (-50, 70), (-110, 50), (-120, 20),
         (-80, 10), (-110, -40), (-70, -90), (-40, -130), (-30, -180)]


def s13():
    o = R(0, 0, W, H, 'url(#night)') + stars(40, 200, H)
    cx, cy, rr = 960, 540, 400

    def orbit(t):
        t = math.radians(t)
        px, py, a = 800 * math.cos(t), 210 * math.sin(t), math.radians(-14)
        return cx + px * math.cos(a) - py * math.sin(a), cy + px * math.sin(a) + py * math.cos(a)
    ring = f'<ellipse cx="{cx}" cy="{cy}" rx="800" ry="210" fill="none" stroke="{CREAM}" stroke-width="3" stroke-dasharray="6 16" opacity=".6" transform="rotate(-14 {cx} {cy})"/>'
    o += ring
    for t in (235, 300):
        x, y = orbit(t)
        o += robot(x, y + 30, 0.34, 0, clean=True)
    o += Ci(cx, cy, rr + 16, CYAN, extra='opacity=".25" filter="url(#blur)"') + Ci(cx, cy, rr, 'url(#globe)', CYAN, 5)
    cid = uid()
    land = PG([(cx + x * 1.15, cy - 30 + y * 1.15) for x, y in INDIA], '#2f9a72', GREEN, 4)
    land += E(cx - 420, cy + 40, 150, 230, '#2f9a72', GREEN, 4) + E(cx - 330, cy - 280, 220, 90, '#2f9a72', GREEN, 4)
    land += E(cx + 330, cy - 250, 190, 110, '#2f9a72', GREEN, 4) + E(cx + 370, cy + 130, 50, 90, '#2f9a72', GREEN, 4) + E(cx + 300, cy + 330, 110, 50, '#2f9a72', GREEN, 4)
    grat = ''.join(E(cx, cy, rr * k, rr, 'none', '#6f7fe0', 2, 'opacity=".4"') for k in (0.33, 0.66)) + L(cx, cy - rr, cx, cy + rr, '#6f7fe0', 2, 'opacity=".4"')
    grat += ''.join(L(cx - rr, cy + d, cx + rr, cy + d, '#6f7fe0', 2, 'opacity=".4"') for d in (-260, -130, 0, 130, 260))
    o += f'<clipPath id="{cid}"><circle cx="{cx}" cy="{cy}" r="{rr-3}"/></clipPath><g clip-path="url(#{cid})">{land}{grat}</g>'
    mx, my = cx + 8 * 1.15, cy - 30 + 186 * 1.15
    for i, (tx, ty) in enumerate(((250, 230), (1680, 210), (200, 760), (1730, 800), (1130, 80), (1560, 520), (420, 480))):
        col = MAG if i % 2 else CYAN
        o += P(f'M{mx},{my} Q{(mx+tx)/2},{min(my, ty)-260} {tx},{ty}', col, 5, extra=f'opacity=".9" {GLOW}') + Ci(tx, ty, 11, col, extra=GLOW)
    for rad, op in ((60, 0.25), (38, 0.5)):
        o += Ci(mx, my, rad, 'none', YEL, 5, f'opacity="{op}"')
    o += Ci(mx, my, 16, '#e31b23', YEL, 6, GLOW)
    for t in (30, 155):
        x, y = orbit(t)
        o += robot(x, y + 40, 0.42, 0, look=(0, -0.5), clean=True)
    for i, (x0, sgn) in enumerate(((0, 1), (W, -1))):
        for k, col in enumerate(('#e31b23', '#ffd100', '#e31b23')):
            o += P(f'M{x0},{40+k*70} c{sgn*120},-60 {sgn*160},90 {sgn*290},20 s{sgn*120},70 {sgn*230},-10', col, 16, extra='opacity=".9"')
    o += CAP(T('MANDYA → THE WORLD', 960, 1030, 70, YEL, 'middle', extra=f'stroke="{INK}" stroke-width="14" paint-order="stroke"'))
    return o


def s14():
    o = R(0, 0, W, H, '#030308') + L(960, 60, 960, 1020, '#1e1e3a', 4)
    tick = [(210, 520), (300, 430), (440, 570), (700, 250), (790, 340), (440, 760)]
    o += PG(tick, 'url(#gridpat)', GREEN, 8, GLOW)
    o += L(1210, 290, 1670, 750, RED, 120, 'opacity=".5" filter="url(#blur)"') + L(1670, 290, 1210, 750, RED, 120, 'opacity=".5" filter="url(#blur)"')

    def strip(rot):
        pts = [(-340, -58)] + [(-340 + i * 0 + (0 if i % 2 else 16), -58 + i * 14.5) for i in range(9)]
        left = [((-340 + (16 if i % 2 else 0)), -58 + i * 14.5) for i in range(9)]
        right = [((340 - (16 if i % 2 else 0)), 58 - i * 14.5) for i in range(9)]
        s = PG(left + right, TAPE, '#8d90a0', 4)
        for k in (-200, -60, 90, 230):
            s += L(k, -50, k + 14, 50, '#a9acba', 3)
        return G(s, 1440, 520, 1, rot)
    o += strip(45) + strip(-45)
    o += CAP(T('Sim says yes.', 480, 940, 78, GREEN, 'middle', extra=GLOW) + T('Real says no.', 1440, 940, 78, RED, 'middle', extra=GLOW))
    return o


def s15():
    o = R(0, 0, W, H, INK)
    tw, th = 240, 216
    for i in range(8):
        for j in range(5):
            col = MAG if (i + j) % 2 else CYAN
            t = R(6, 6, tw - 12, th - 12, '#0c1040', 8, col, 3) + R(6, 6, tw - 12, 24, col, 8, extra='opacity=".85"')
            t += Ci(22, 18, 5, INK) + Ci(38, 18, 5, INK)
            for k in range(7):
                t += L(120, 96, -60 + k * 60, 210, col, 1.5, 'opacity=".5"')
            for yy in (112, 140, 180):
                t += L(8, yy, 232, yy, col, 1.5, 'opacity=".5"')
            t += E(120, 150, 86, 34, 'none', GREEN, 4)
            ang = math.radians((i * 47 + j * 83) % 360)
            t += robot(120 + 86 * math.cos(ang), 150 + 34 * math.sin(ang) + 14, 0.2, 0, clean=True)
            o += G(clip(t, 0, 0, tw, th), i * tw, j * th)
    for a in (-60, -20, 25, 62):
        an = math.radians(a - 90)
        o += PG([(960, 1180), (960 + 1800 * math.cos(an - 0.09), 1180 + 1800 * math.sin(an - 0.09)),
                 (960 + 1800 * math.cos(an + 0.09), 1180 + 1800 * math.sin(an + 0.09))], MAG if a % 2 else CYAN, extra='opacity=".16"')
    o += CAP(G(T('GAZEBO!', 0, 0, 360, '#fff', 'middle', extra=f'stroke="{INK}" stroke-width="50" paint-order="stroke"')
               + T('GAZEBO!', 0, 0, 360, '#fff', 'middle', extra=f'stroke="{MAG}" stroke-width="12" paint-order="stroke" {GLOW}'), 960, 660, 1, -5))
    return o


def s16():
    return room(True)


def thumb():
    o = sim_half() + real_half(flipped=True) + divider()
    if CAPTIONS:
        st = f'stroke="{INK}" stroke-width="46" paint-order="stroke"'
        st2 = f'stroke="{MAG}" stroke-width="10" paint-order="stroke" {GLOW}'
        for s, y in (('IT WORKS', 300), ('IN GAZEBO', 520)):
            o += T(s, 960, y, 220, '#fff', 'middle', extra=st) + T(s, 960, y, 220, '#fff', 'middle', extra=st2)
    return o


SCENES = [('01-intro', s01), ('02-verse1-launch', s02), ('03-verse1-corner', s03), ('04-prechorus-tf-tree', s04),
          ('05-chorus1-sim-vs-real', s05), ('06-postchorus-neon', s06), ('07-verse2-id-card', s07), ('08-break-comic', s08),
          ('09-chorus2-micromouse', s09), ('10-chorus2-lab-crowd', s10), ('11-bridge-interview', s11), ('12-bridge-mandya', s12),
          ('13-final-chorus-globe', s13), ('14-breakdown', s14), ('15-drop', s15), ('16-outro', s16), ('thumbnail', thumb)]

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def main():
    global CAPTIONS
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    want = sys.argv[1:]
    prof = tempfile.mkdtemp(prefix='gazebo-chrome-')
    for captions, sub in ((True, 'images'), (False, 'images-no-text')):
        CAPTIONS = captions
        svgdir, outdir = os.path.join(root, 'art', 'svg', sub), os.path.join(root, sub)
        os.makedirs(svgdir, exist_ok=True)
        os.makedirs(outdir, exist_ok=True)
        for name, fn in SCENES:
            if want and not any(name.startswith(w) for w in want):
                continue
            _uid[0] = 0
            svg = os.path.join(svgdir, name + '.svg')
            with open(svg, 'w', encoding='utf-8') as f:
                f.write(page(fn()))
            png = os.path.join(outdir, name + '.png')
            subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={prof}',
                            f'--window-size={W},{H}', f'--screenshot={png}', 'file://' + svg],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
            print(sub, name, 'ok' if os.path.exists(png) else 'FAILED')


if __name__ == '__main__':
    main()
