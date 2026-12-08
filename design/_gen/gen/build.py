# -*- coding: utf-8 -*-
import json, os, sys, re, importlib, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
MODS = [m for m in ['s_dash', 's_inc', 's_ops', 's_gov', 's_stage', 's_phone'] if os.path.exists(os.path.join(HERE, m + '.py'))]
ROOT = os.path.join(BASE, 'root'); PROJ = os.path.join(ROOT, 'project'); PREV = os.path.join(BASE, 'preview')
os.makedirs(PROJ, exist_ok=True); os.makedirs(PREV, exist_ok=True)
HF = os.path.join(BASE, 'heights.json')
heights = json.load(open(HF)) if os.path.exists(HF) else {}
bm = json.load(open(os.path.join(BASE, 'maps', 'blob-map.json')))
screens = []
for m in MODS:
    screens += importlib.import_module(m).SCREENS
only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
for s in screens:
    w = s.get('w', 1440); h = s.get('h') or heights.get(s['file'], 900)
    s['W'], s['H'] = w, h
    if only and s['file'].replace('.dc.html', '') not in only: continue
    html = doc(s['doc'], s['fn'](), w, h, s.get('theme', LIGHT), s.get('css', ''))
    assert '{{' not in html.split('<script type="text/x-dc"')[0], s['file']
    open(os.path.join(PROJ, s['file']), 'w').write(html)
    p = html.replace('<script src="./support.js"></script>', '')
    for k, v in bm.items(): p = p.replace('/_blob/' + k, 'file://' + os.path.join(BASE, 'maps', v))
    open(os.path.join(PREV, s['file'].replace('.dc.html', '.html')), 'w').write(p.replace('.dc.html', '.html'))
json.dump([dict(file=s['file'], w=s['W'], h=s['H'], page=not s.get('h'), fixed=bool(s.get('h'))) for s in screens], open(os.path.join(BASE, 'screens.json'), 'w'))
# canvas.json
ROWS = [('c1', 'لوحة المشغّل · أثناء العطل (الاثنين ١١:٠٥ ص)'), ('c2', 'لوحة المشغّل · بعد عودة الخدمة (١:٢٠ م)'), ('c3', 'لوحة المشغّل · الحوكمة والنظام ووضع العرض'), ('p', 'تطبيق العميل · iPhone'), ('v', 'صفحة التحقق العامة · ويب الجوال')]
boards, order, notes = {}, [], {}
y = 0
for rk, rt in ROWS:
    rs = [s for s in screens if s['row'] == rk]
    if not rs: continue
    if rk == 'v':  # verify sits right of the phones row
        y = py; x = px + 240
    else:
        x = 0
    x0 = x
    for s in rs:
        b = dict(x=x, y=y, w=s['W'], h=s['H'], title=s['title'])
        if not s.get('h'): b['expand'] = 'fill'
        if s.get('radius'): b['radius'] = s['radius']
        if re.search(r'href="[A-Za-z]+\.dc\.html"', open(os.path.join(PROJ, s['file'])).read()): b['is_interactive'] = True
        boards[s['file']] = b; order.append(s['file']); x += s['W'] + 80
    notes['sec-' + rk] = dict(x=x0, y=y - 480, text=rt, kind='title1', maxW=x - 80 - x0)
    if rk == 'p': py, px = y, x - 80
    y += max(s['H'] for s in rs) + 120 + 560
canvas = dict(v=3, createdOnFiles=dict(v=1, at='2026-12-07T19:30:00Z'), title='ميزان — تصميم النظام', launch=dict(view='canvas'), pages=[], boards=boards, order=order, notes=notes,
              designSystems=[dict(title='Saudi Soft', namespace='saudi-soft', artifact='https://claude.ai/artifact/PxbB5dfYZHsLNGN218XNgv', version='1796100605-fa07', copiedAt='2026-12-07T19:30:00Z')])
json.dump(canvas, open(os.path.join(PROJ, 'canvas.json'), 'w'), ensure_ascii=False, indent=1)
print('built', len(screens), 'screens')
