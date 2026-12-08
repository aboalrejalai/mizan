# -*- coding: utf-8 -*-
from lib import *

DAYS = [120, 95, 210, 160, 88, 140, 310, 175, 130, 96, 240, 188, 150, 402, 221, 134, 99, 180, 265, 143, 117, 208, 330, 156, 122, 190, 248, 171, 205, 279]
RIGHTS = [116, 95, 201, 160, 84, 140, 298, 170, 130, 92, 240, 181, 150, 389, 214, 134, 95, 180, 257, 139, 117, 200, 318, 156, 118, 190, 240, 166, 199, 38]
TOT_A, TOT_R = sum(DAYS), sum(RIGHTS)


def chart(u):
    t = u.t
    W, H, L, R, T, B = 760, 216, 12, 44, 12, 28
    mx = 450
    xs = [L + i * (W - L - R) / 29 for i in range(30)]
    y = lambda v: T + (H - T - B) * (1 - v / mx)
    pa = ' '.join(f'{"M" if i == 0 else "L"}{xs[i]:.1f},{y(v):.1f}' for i, v in enumerate(DAYS))
    pr = ' '.join(f'{"M" if i == 0 else "L"}{xs[i]:.1f},{y(v):.1f}' for i, v in enumerate(RIGHTS[:29]))
    base = y(0)
    g = ''
    for v in (0, 150, 300, 450):
        g += f'<line x1="{L}" x2="{W - R}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="{t["border"]}" stroke-width="1"></line>'
        g += f'<text x="{W - R + 8}" y="{y(v) + 4:.1f}" font-size="11" fill="{t["mut"]}" text-anchor="start">{ar(str(v))}</text>'
    labs = [(0, '٨ نوفمبر'), (7, '١٥ نوفمبر'), (14, '٢٢ نوفمبر'), (21, '٢٩ نوفمبر'), (29, 'اليوم')]
    for i, lb in labs:
        g += f'<text x="{xs[i]:.1f}" y="{H - 8}" font-size="11" fill="{t["mut"]}" text-anchor="{"start" if i == 0 else "end" if i == 29 else "middle"}">{lb}</text>'
    return (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="مخطط الخطوط المتأثرة والحقوق المؤدّاة يوميًا لآخر ٣٠ يومًا" style="display: block; width: 100%; height: auto; font-family: inherit; direction: ltr;">{g}'
            f'<path d="{pa} L{xs[29]:.1f},{base:.1f} L{xs[0]:.1f},{base:.1f} Z" fill="{t["c4"]}" fill-opacity="0.28"></path><path d="{pa}" fill="none" stroke="{t["c2"]}" stroke-width="2" stroke-linejoin="round"></path>'
            f'<path d="{pr} L{xs[28]:.1f},{base:.1f} L{xs[0]:.1f},{base:.1f} Z" fill="{t["c1"]}" fill-opacity="0.16"></path><path d="{pr}" fill="none" stroke="{t["c1"]}" stroke-width="2" stroke-linejoin="round"></path>'
            f'<line x1="{xs[29]:.1f}" x2="{xs[29]:.1f}" y1="{T}" y2="{base:.1f}" stroke="{t["faint"]}" stroke-width="1" stroke-dasharray="3 3"></line>'
            f'<circle cx="{xs[29]:.1f}" cy="{y(DAYS[29]):.1f}" r="4" fill="{t["card"]}" stroke="{t["c2"]}" stroke-width="2"></circle>'
            f'<circle cx="{xs[28]:.1f}" cy="{y(RIGHTS[28]):.1f}" r="4" fill="{t["card"]}" stroke="{t["c1"]}" stroke-width="2"></circle></svg>')


def legend(u, items):
    t = u.t
    out = ''
    for kind, color, label in items:
        if kind == 'sq':
            sw = f'<span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 3px; background: {color};"></span>'
        elif kind == 'dot':
            sw = f'<span aria-hidden="true" style="width: 10px; height: 10px; box-sizing: border-box; border-radius: 9999px; border: 2px solid {color}; background: {t["card"]};"></span>'
        elif kind == 'line':
            sw = f'<span aria-hidden="true" style="width: 16px; height: 3px; border-radius: 2px; background: {color};"></span>'
        elif kind == 'dash':
            sw = f'<span aria-hidden="true" style="width: 16px; height: 0; border-top: 3px dashed {color};"></span>'
        else:
            sw = f'<span aria-hidden="true" style="width: 12px; height: 10px; border-radius: 3px; border: 1.5px solid {color}; background: {kind};"></span>'
        out += f'<span style="display: inline-flex; align-items: center; gap: 6px;">{sw}{label}</span>'
    return f'<div style="display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12px; line-height: 16px; color: {t["mut"]};">{out}</div>'


def inc_cell(u, title, place, iid, href='IncidentLive.dc.html'):
    t = u.t
    return (f'<a class="lk" href="{href}" style="display: block; color: {t["fg"]}; font-weight: 600;">{title}</a>'
            f'<span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{place} · {ltr(iid)}</span>')


def notif_cell(u, pct, sub):
    t = u.t
    return (f'<span style="display: flex; align-items: center; gap: 8px; min-width: 120px;">{u.progress(pct)}<span style="font-weight: 600; min-width: 36px;">{ar(str(pct))}٪</span></span>'
            f'<span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{sub}</span>')


def dashboard(t):
    u = UI(t)
    dark = t['name'] == 'dark'
    view = 'dash-dark' if dark else 'dash-light'
    kp = ''.join([
        u.kpi('triangle-alert', 'أعطال نشطة', '٣', u.badge('١ مرتفع الخطورة', 'danger', dot=True)),
        u.kpi('smartphone', 'خطوط متأثرة الآن', '٢٤١', '<span>في ٣ مدن · ٧ مواقع خلوية</span>'),
        u.kpi('bell-ring', 'نسبة الإبلاغ', '٩٦٫٤٪', u.badge('+٢٫١', 'success', icon='trending-up') + '<span>خلال ٥ دقائق من الرصد</span>'),
        u.kpi('scale', 'حقوق مؤدّاة', ar(TOT_R), '<span>١٩٬٨٧٠ ساعة أُعيدت تلقائيًا</span>', unit='خطًا'),
        u.kpi('file-badge', 'شهادات صادرة', ar(TOT_R), '<span>٣١٨ عملية تحقق برمز QR</span>'),
        u.kpi('landmark', 'شكاوى مصعّدة للهيئة', '٩', u.badge('مثال توضيحي', 'neutral') + '<span>نطاق القطاع ٢–٢٣١</span>', unit='لكل ١٠٠ ألف'),
    ])
    def r(title, place, iid, href, sev, st, since, n, pct, sub, eta, status):
        tt = (f'<span style="display: flex; align-items: center; gap: 8px;"><a class="lk" href="{href}" style="font-weight: 600;">{title}</a>{sev}</span>'
              f'<span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{place} · بدأ {st} · {since}</span>')
        return [tt, f'<b style="font-weight: 600;">{n}</b>', notif_cell(u, pct, sub), eta, status]
    rows = [
        r('قطع كيبل ألياف', 'حي الياسمين، الرياض', 'INC-1207-004', 'IncidentLive.dc.html', u.badge('مرتفعة', 'danger', dot=True), '٩:٠٠ ص', 'منذ ٢ س ٥ د', '٤٥', 82, '٣٧ من ٤٥', '١٢:٠٠–١:٠٠ م', u.badge('قيد الإصلاح', 'warn', dot=True)),
        r('انقطاع تغذية كهربائية', 'حي الصفا، جدة', 'INC-1207-003', 'Incidents.dc.html', u.badge('متوسطة', 'warn', dot=True), '٨:٢٠ ص', 'منذ ٢ س ٤٥ د', '١٣٢', 96, '١٢٧ من ١٣٢', '١١:٣٠ ص', u.badge('قيد الإصلاح', 'warn', dot=True)),
        r('صيانة طارئة لمحطة', 'حي الريان، بريدة', 'INC-1207-002', 'Incidents.dc.html', u.badge('منخفضة', 'info', dot=True), '٧:٤٥ ص', 'منذ ٣ س ٢٠ د', '٦٤', 100, '٦٤ من ٦٤', '١١:١٥ ص', u.badge('تحقق من العودة', 'info', dot=True)),
        r('انقطاع جزئي في الخدمة', 'حي الشاطئ، الدمام', 'INC-1207-001', 'Incidents.dc.html', u.badge('منخفضة', 'info', dot=True), '٤:٤٥ ص', 'دام ١ س ٢٥ د', '٣٨', 100, '٣٨ من ٣٨', 'عادت ٦:١٠ ص', u.badge('أُدّيت الحقوق', 'success', icon='check')),
    ]
    outages = u.card(u.table(['العطل', 'الخطوط', 'الإبلاغ', 'العودة المتوقعة', 'الحالة'], rows),
                     'الأعطال الحية', '٣ أعطال نشطة وعطل أُغلق اليوم', u.btn('كل الأعطال', 'ghost', None, 'sm', 'Incidents.dc.html', icon_end='chevron-left'), flush=True, style='flex: 1.7 1 620px;')
    pins = ''.join(u.dot(view, k) for k in PTS[view]['pts'] if k[0] in 'kf')
    pins += ''.join(u.dot(view, k, 'danger', size=28) for k in ('t1', 't2', 't3'))
    pins += u.pin(view, 'cut', 'قطع الكيبل', 'unplug', 'danger', selected=True)
    mp = u.mapbox(view, pins, 'خريطة حي الياسمين شمال الرياض: منطقة التأثر ومسار الليف المقطوع والأبراج', radius=10)
    lg = legend(u, [(t['dangerBg'], t['danger'], 'منطقة التأثر'), ('dot', t['danger'], 'برج متوقف'), ('dot', t['pri'], 'برج يعمل'), ('line', t['info'], 'ليف سليم'), ('dash', t['danger'], 'ليف مقطوع')])
    st3 = lambda v, l: f'<div style="flex: 1; padding: 8px 12px; border-radius: 10px; background: {t["g50"]}; border: 1px solid {t["border"]};"><span style="display: block; font-size: 16px; line-height: 24px; font-weight: 700;">{v}</span><span style="display: block; font-size: 12px; line-height: 16px; color: {t["mut"]};">{l}</span></div>'
    lg += f'<div style="display: flex; gap: 8px;">{st3("٣", "أبراج متوقفة")}{st3("٤٥", "خطًا متأثرًا")}{st3("٢ س ٥ د", "منذ الرصد")}</div>'
    mapc = u.card(f'<div style="display: flex; flex-direction: column; gap: 12px;">{mp}{lg}</div>', 'خريطة العطل', 'حي الياسمين، شمال الرياض',
                  u.btn('الخريطة الحية', 'outline', 'map', 'sm', 'LiveMap.dc.html'), style='flex: 1 1 380px;')
    ch = (f'<div style="display: flex; flex-direction: column; gap: 12px;">{chart(u)}'
          f'{legend(u, [("sq", t["c2"], "خطوط متأثرة · " + ar(TOT_A)), ("sq", t["c1"], "خطوط أُدّي حقها تلقائيًا · " + ar(TOT_R))])}</div>')
    chc = u.card(ch, 'الخطوط المتأثرة وأداء الحقوق', 'يوميًا · حقوق اليوم تُقيَّد عند عودة الخدمة', u.tabs(['٧ أيام', '٣٠ يومًا', '٩٠ يومًا'], 1), style='flex: 1.7 1 620px;')

    def att(icon, tone, title, desc, link, href):
        bg, fg = {'warn': (t['warnBg'], t['warnTx']), 'info': (t['infoBg'], t['infoTx']), 'danger': (t['dangerBg'], t['dangerTx']), 'pri': (t['priTint'], t['pri'])}[tone]
        return (f'<li style="list-style: none; display: flex; align-items: flex-start; gap: 12px; padding: 12px 20px;">'
                f'<span style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: {bg}; color: {fg}; flex-shrink: 0;">{ic(icon, 16)}</span>'
                f'<span style="flex: 1; min-width: 0;"><span style="display: block; font-weight: 600;">{title}</span><span style="display: block; font-size: 13px; line-height: 20px; color: {t["mut"]};">{desc}</span></span>'
                f'<a class="lk" href="{href}" style="font-size: 13px; font-weight: 500; color: {t["pri"]}; white-space: nowrap; padding: 6px 0;">{link}</a></li>')
    sp = f'<li aria-hidden="true" style="list-style: none; height: 1px; background: {t["border"]};"></li>'
    al = sp.join([
        att('hard-hat', 'warn', 'السبب مستثنى في العقود', 'عطل الياسمين سببه مقاول. قاعدتك الحالية تشمله بالاستحقاق.', 'القاعدة', 'Rules.dc.html'),
        att('wifi-off', 'info', '٨ خطوط لم يصلها الإبلاغ بعد', 'بلا Wi-Fi ولا بريد. تصلها رسالة نصية فور عودة الخدمة.', 'الرسائل', 'Messages.dc.html'),
        att('repeat', 'danger', '٣ خطوط تكرر عليها الانقطاع', 'انقطاعان خلال ٣٠ يومًا في حي الياسمين.', 'الخطوط', 'Lines.dc.html'),
        att('calendar-clock', 'pri', 'صيانة مجدولة الليلة ١:٠٠ ص', '٨٦ خطًا في حي الندى يُبلَّغون مسبقًا الساعة ٦:٠٠ م.', 'الخريطة', 'LiveMap.dc.html'),
    ])
    attc = u.card(f'<ul style="margin: 0; padding: 0;">{al}</ul>', 'يحتاج انتباهك', '٤ بنود', flush=True, gap=4, style='flex: 1 1 380px;')
    head = u.page_head('layout-dashboard', 'لوحة التحكم', 'الاثنين ٧ ديسمبر ٢٠٢٦ · آخر تحديث ١١:٠٥ ص · المؤشرات لآخر ٣٠ يومًا',
                       u.select('آخر ٣٠ يومًا', 150, 'calendar') + u.btn('تصدير', 'outline', 'download') + u.btn('وضع العرض', 'default', 'presentation', href='Stage.dc.html'))
    row = lambda a, b: f'<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch;">{a}{b}</div>'
    content = (head + f'<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px;">{kp}</div>' + row(outages, mapc) + row(chc, attc))
    home = 'DashboardDark.dc.html' if dark else 'Main.dc.html'
    return u.shell('dash', [('ميزان', home), 'لوحة التحكم'], content, dark_href='Main.dc.html' if dark else 'DashboardDark.dc.html', home=home)


SCREENS = [
    dict(file='Main.dc.html', title='لوحة ١ · لوحة التحكم', doc='ميزان · لوحة التحكم', fn=lambda: dashboard(LIGHT), theme=LIGHT, row='c1'),
    dict(file='DashboardDark.dc.html', title='لوحة ١ب · لوحة التحكم (داكن)', doc='ميزان · لوحة التحكم (الوضع الداكن)', fn=lambda: dashboard(DARK), theme=DARK, row='c1'),
]
