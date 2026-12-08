# -*- coding: utf-8 -*-
"""Customer side: the operator's own iOS app (390x844, no fake status bar) and the public verify page (mobile web)."""
from lib import *
from s_gov import qr_svg

T = LIGHT
u = UI(T)
PBG = '#F3F4F6'
W, H = 390, 844
SAFE_T, SAFE_B = 54, 34


def root(inner, bg=PBG, color=None):
    return (f'<div dir="rtl" style="position: relative; width: 100%; height: {H}px; box-sizing: border-box; display: flex; flex-direction: column; background: {bg}; '
            f'font-family: {FONT}; color: {color or T["fg"]}; font-size: 15px; line-height: 22px; overflow: hidden;">{inner}</div>')


def tabbar(active, alert=True):
    items = [('home', 'الرئيسية', 'house'), ('svc', 'الخدمة', 'activity'), ('bill', 'الفواتير', 'receipt-text'), ('me', 'حسابي', 'user-round')]
    out = ''
    for k, label, icon in items:
        on = k == active
        c = T['pri'] if on else T['faint']
        dot = (f'<span aria-hidden="true" style="position: absolute; top: -2px; inset-inline-end: -4px; width: 8px; height: 8px; border-radius: 9999px; background: {T["danger"]}; border: 2px solid #FFFFFF;"></span>') if k == 'svc' and alert else ''
        out += (f'<a href="#" aria-current="{"page" if on else "false"}" style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; padding-top: 8px; color: {c}; font-size: 11px; line-height: 14px; font-weight: {600 if on else 500};">'
                f'<span style="position: relative; display: flex;">{ic(icon, 24, sw=2 if on else 1.75)}{dot}</span>{label}</a>')
    return (f'<nav aria-label="التنقل الرئيسي" style="flex-shrink: 0; display: flex; height: {49 + SAFE_B}px; box-sizing: border-box; padding: 0 8px {SAFE_B}px; background: rgba(255,255,255,0.96); border-top: 1px solid {T["border"]};">{out}</nav>')


def navbar(title, back='رجوع', trailing='', color=None):
    c = color or T['pri']
    b = (f'<a href="#" style="justify-self: start; display: inline-flex; align-items: center; gap: 2px; height: 44px; color: {c}; font-size: 17px;">{ic("chevron-right", 22)}{back}</a>') if back else '<span></span>'
    return (f'<div style="flex-shrink: 0; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: 44px; padding: 0 10px;">{b}'
            f'<span style="font-size: 17px; line-height: 22px; font-weight: 600;">{title}</span><span style="justify-self: end; display: inline-flex; align-items: center; gap: 4px;">{trailing}</span></div>')


def navicon(icon, label):
    return f'<button type="button" aria-label="{label}" style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border: 0; background: transparent; color: {T["pri"]};">{ic(icon, 22)}</button>'


def big(title, sub=''):
    s = f'<p style="margin: 2px 0 0; font-size: 15px; line-height: 22px; color: {T["mut"]};">{sub}</p>' if sub else ''
    return f'<div style="padding: 4px 4px 0;"><h1 style="margin: 0; font-size: 30px; line-height: 40px; font-weight: 700;">{title}</h1>{s}</div>'


def group(inner, pad=16, style=''):
    return f'<section style="flex-shrink: 0; box-sizing: border-box; padding: {pad}px; border-radius: 16px; background: #FFFFFF; box-shadow: {T["e1"]}; {style}">{inner}</section>'


def body(inner, gap=12, pad='4px 16px 16px'):
    return f'<main style="flex: 1; min-height: 0; box-sizing: border-box; display: flex; flex-direction: column; gap: {gap}px; padding: {pad}; overflow: hidden;">{inner}</main>'


def safe(h=SAFE_T):
    return f'<div aria-hidden="true" style="flex-shrink: 0; height: {h}px;"></div>'


def pbtn(label, variant='default', icon=None, href=None):
    v = {'default': f'background: {T["pri"]}; color: #FFFFFF; border: 1px solid {T["pri"]};', 'outline': f'background: #FFFFFF; color: {T["fg"]}; border: 1px solid {T["border"]};',
         'soft': f'background: {T["priTint"]}; color: {T["priTx"]}; border: 1px solid transparent;'}[variant]
    st = f'display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 50px; box-sizing: border-box; border-radius: 14px; font-size: 16px; font-weight: 600; {v}'
    inner = (ic(icon, 18) if icon else '') + label
    return f'<a href="{href}" style="{st}">{inner}</a>' if href else f'<button type="button" style="{st}">{inner}</button>'


def lrow(icon, title, sub='', end='', last=False, tone='mut'):
    c = {'mut': (T['muted'], T['label']), 'pri': (T['priTint'], T['pri']), 'danger': (T['dangerBg'], T['danger']), 'info': (T['infoBg'], T['info'])}[tone]
    s = f'<span style="display: block; font-size: 13px; line-height: 18px; color: {T["mut"]};">{sub}</span>' if sub else ''
    return (f'<li style="list-style: none; display: flex; align-items: center; gap: 12px; padding: 11px 0; {"" if last else "border-bottom: 1px solid " + T["muted"] + ";"}">'
            f'<span style="display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 9px; background: {c[0]}; color: {c[1]}; flex-shrink: 0;">{ic(icon, 18)}</span>'
            f'<span style="flex: 1; min-width: 0;"><span style="display: block; font-size: 15px; line-height: 22px; font-weight: 500;">{title}</span>{s}</span>{end}</li>')


CHEV = f'<span style="display: flex; color: {T["faint"]};">{ic("chevron-left", 18)}</span>'


# ---------------------------------------------------------------- 1 · lock screen push
def push():
    def note(icon_html, app, when, title, text, dim=False):
        return (f'<article style="display: flex; gap: 12px; padding: 14px; border-radius: 22px; background: rgba(255,255,255,{0.1 if dim else 0.18}); border: 1px solid rgba(255,255,255,0.16); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);">'
                f'{icon_html}<div style="flex: 1; min-width: 0;"><div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px;"><span style="font-size: 13px; line-height: 18px; font-weight: 600; color: rgba(255,255,255,0.78);">{app}</span>'
                f'<span style="font-size: 12px; color: rgba(255,255,255,0.6); white-space: nowrap;">{when}</span></div>'
                f'<h2 style="margin: 1px 0 0; font-size: 16px; line-height: 22px; font-weight: 600; color: #FFFFFF;">{title}</h2>'
                f'<p style="margin: 2px 0 0; font-size: 14px; line-height: 21px; color: rgba(255,255,255,0.9);">{text}</p></div></article>')
    op = f'<span style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: #1B8354; color: #FFFFFF; flex-shrink: 0;">{ic("radio-tower", 22)}</span>'
    cal = f'<span style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: #FFFFFF; color: #D92D20; flex-shrink: 0;">{ic("calendar-clock", 22)}</span>'
    circ = lambda i, a: f'<button type="button" aria-label="{a}" style="display: flex; align-items: center; justify-content: center; width: 50px; height: 50px; border: 0; border-radius: 9999px; background: rgba(255,255,255,0.16); color: #FFFFFF; backdrop-filter: blur(16px);">{ic(i, 22)}</button>'
    inner = (f'{safe(70)}<div style="display: flex; flex-direction: column; align-items: center; color: #FFFFFF;"><span style="display: flex; color: rgba(255,255,255,0.85);">{ic("lock", 20)}</span>'
             f'<span style="margin-top: 14px; font-size: 20px; line-height: 28px; font-weight: 500; color: rgba(255,255,255,0.88);">الاثنين ٧ ديسمبر</span>'
             f'<span style="font-size: 92px; line-height: 100px; font-weight: 600; letter-spacing: -1px; font-variant-numeric: tabular-nums;">٩:٠٥</span></div>'
             f'<div style="flex: 1;"></div><div style="display: flex; flex-direction: column; gap: 8px; padding: 0 12px;">'
             f'{note(op, "مشغّل تجريبي", "الآن", "عطل في حيّك", "نعلم بوجود عطل في حيّك. السبب: قطع كيبل. الإصلاح المتوقع بين ١٢:٠٠ و١:٠٠ ظهرًا. التحديث القادم ١١:٠٠.")}'
             f'{note(cal, "التقويم", "قبل ٥ دقائق", "اجتماع الفريق الأسبوعي", "١٠:٠٠ ص · عبر الإنترنت", True)}</div>'
             f'<div style="display: flex; justify-content: space-between; padding: 28px 46px {SAFE_B + 16}px;">{circ("flashlight", "المصباح")}{circ("camera", "الكاميرا")}</div>')
    return root(inner, 'radial-gradient(120% 60% at 80% 0%, rgba(27,131,84,0.55), rgba(27,131,84,0) 60%), radial-gradient(90% 50% at 10% 100%, rgba(21,112,239,0.28), rgba(21,112,239,0) 60%), #0A1220', '#FFFFFF')


# ---------------------------------------------------------------- 2 · outage status
def status():
    def step(state, label, tm):
        if state == 'done':
            node = f'<span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 9999px; background: {T["pri"]}; color: #FFFFFF;">{ic("check", 13, sw=3)}</span>'
        elif state == 'now':
            node = f'<span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; box-sizing: border-box; border-radius: 9999px; border: 2px solid {T["warn"]}; background: {T["warnBg"]};"><span style="width: 8px; height: 8px; border-radius: 9999px; background: {T["warn"]};"></span></span>'
        else:
            node = f'<span style="display: block; width: 22px; height: 22px; box-sizing: border-box; border-radius: 9999px; border: 2px dashed {T["g300"]}; background: #FFFFFF;"></span>'
        c = T['fg'] if state != 'todo' else T['mut']
        return (f'<li style="list-style: none; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; position: relative; z-index: 1;">{node}'
                f'<span style="font-size: 12px; line-height: 16px; font-weight: {600 if state == "now" else 500}; color: {c}; white-space: nowrap;">{label}</span>'
                f'<span style="font-size: 11px; line-height: 14px; color: {T["mut"]}; font-variant-numeric: tabular-nums;">{tm}</span></li>')
    track = (f'<div style="position: relative;"><span aria-hidden="true" style="position: absolute; top: 10px; right: 12.5%; left: 12.5%; height: 2px; background: {T["border"]};"></span>'
             f'<span aria-hidden="true" style="position: absolute; top: 10px; right: 12.5%; width: 50%; height: 2px; background: {T["pri"]};"></span>'
             f'<ol aria-label="مراحل الإصلاح" style="display: flex; margin: 0; padding: 0;">{step("done", "رُصد العطل", "٩:٠٠ ص")}{step("done", "وصل الفريق", "٩:٤٠ ص")}{step("now", "لحام الكيبل", "الآن")}{step("todo", "عودة الخدمة", "١٢:٠٠–١:٠٠")}</ol></div>')
    eta = group(f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;"><span style="font-size: 13px; line-height: 18px; color: {T["mut"]};">العودة المتوقعة</span>{u.badge("العطل قائم", "danger", dot=True)}</div>'
                f'<div style="display: flex; align-items: baseline; gap: 8px; margin-top: 2px;"><span style="font-size: 32px; line-height: 42px; font-weight: 700; font-variant-numeric: tabular-nums;">١٢:٠٠ – ١:٠٠</span><span style="font-size: 15px; color: {T["mut"]};">ظهرًا</span></div>'
                f'<p style="margin: 2px 0 14px; font-size: 14px; line-height: 21px; color: {T["label"]};">مقاول حفر قطع كيبل التغذية قرب حيّك. فريقنا في الموقع يلحمه الآن.</p>{track}'
                f'<div style="display: flex; align-items: center; gap: 8px; margin-top: 14px; padding: 10px 12px; border-radius: 12px; background: {T["g50"]}; font-size: 13px; line-height: 18px; color: {T["label"]};">'
                f'<span style="display: flex; color: {T["mut"]};">{ic("clock", 16)}</span><span style="flex: 1;">آخر تحديث ١١:٠٠ ص · <b style="font-weight: 600; color: {T["fg"]};">القادم ١٢:٠٠ م</b> حتى لو لم يتغير شيء</span></div>')
    view = 'phone'
    V = PTS[view]
    me = (f'<span style="position: absolute; left: {172 / V["w"] * 100:.2f}%; top: {104 / V["h"] * 100:.2f}%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 9999px; background: rgba(21,112,239,0.22);">'
          f'<span style="width: 13px; height: 13px; box-sizing: border-box; border-radius: 9999px; background: #1570EF; border: 2.5px solid #FFFFFF; box-shadow: 0 1px 3px rgba(0,0,0,0.3);"></span></span>')
    cx, cy = V['pts']['cut']
    cut = (f'<span style="position: absolute; left: {cx / V["w"] * 100:.2f}%; top: {cy / V["h"] * 100:.2f}%; transform: translate(-50%, -13px); display: flex; flex-direction: column; align-items: center; gap: 3px; z-index: 3;">'
           f'<span style="display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 9999px; background: {T["danger"]}; color: #FFFFFF; border: 2px solid #FFFFFF; box-shadow: 0 2px 4px rgba(0,0,0,0.25);">{ic("unplug", 13)}</span>'
           f'<span style="padding: 1px 8px; border-radius: 9999px; background: {T["danger"]}; color: #FFFFFF; font-size: 11px; line-height: 16px; font-weight: 700; white-space: nowrap;">قطع الكيبل</span></span>')
    pins = ''.join(u.dot(view, k, 'danger', size=22) for k in ('t1', 't2', 't3')) + me + cut
    cap = (f'<span style="position: absolute; right: 8px; bottom: 8px; display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border-radius: 9999px; background: rgba(255,255,255,0.92); font-size: 12px; font-weight: 500; color: {T["label"]}; box-shadow: {T["e2"]};">'
           f'<span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 9999px; background: #1570EF;"></span>أنت داخل منطقة العطل</span>')
    mp = u.mapbox(view, pins + cap, 'خريطة مصغّرة: موقعك داخل منطقة العطل في حي الياسمين ونقطة قطع الكيبل', radius=16, border=False, extra=f'box-shadow: {T["e1"]}; flex-shrink: 0;')
    right = (f'<section style="display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 16px; background: {T["priSub"]}; border: 1px solid {T["sa200"]};">'
             f'<span style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; background: {T["pri"]}; color: #FFFFFF; flex-shrink: 0;">{ic("scale", 20)}</span>'
             f'<div style="flex: 1; min-width: 0;"><span style="display: block; font-size: 15px; line-height: 22px; font-weight: 600; color: {T["priTx"]};">حقّك محفوظ دون طلب</span>'
             f'<span style="display: block; font-size: 13px; line-height: 19px; color: {T["label"]};">لا نحتسب عليك مدة الانقطاع: <b style="font-weight: 600; color: {T["fg"]};">ساعتان و٥ دقائق</b> حتى الآن.</span></div></section>')
    alt = group(f'<ul style="margin: 0; padding: 0;">{lrow("wifi", "بدائل الاتصال الآن", "اتصال Wi-Fi، وأقرب فرع فيه إنترنت مجاني", CHEV, True)}</ul>', pad=0, style='padding: 2px 16px;')
    inner = safe() + navbar('حالة الخدمة', 'الرئيسية', navicon('bell', 'إعدادات التنبيهات')) + body(big('عطل في حيّك', 'قطع كيبل ألياف · منذ ٩:٠٠ ص') + eta + mp + right) + tabbar('svc')
    return root(inner)


# ---------------------------------------------------------------- 3 · prepaid validity frozen
def frozen():
    banner = (f'<a href="AppStatus.dc.html" style="display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 14px; background: {T["dangerBg"]}; border: 1px solid {T["dangerBd"]}; color: {T["dangerTx"]};">'
              f'{ic("triangle-alert", 18)}<span style="flex: 1; font-size: 14px; line-height: 20px; font-weight: 500;">عطل في حيّك · العودة المتوقعة ١٢:٠٠–١:٠٠ ظهرًا</span>{ic("chevron-left", 18)}</a>')
    seg = (f'<div aria-hidden="true" style="display: flex; height: 10px; border-radius: 9999px; overflow: hidden; background: {T["muted"]}; margin-top: 14px;">'
           f'<span style="width: 49%; background: {T["g300"]};"></span><span style="width: 5%; background: repeating-linear-gradient(135deg, #1570EF 0 4px, #84CAFF 4px 8px);"></span><span style="width: 46%; background: {T["sa300"]};"></span></div>'
           f'<div style="display: flex; justify-content: space-between; margin-top: 6px; font-size: 12px; line-height: 16px; color: {T["mut"]};"><span>بدأت ٢٢ نوفمبر</span><span style="color: {T["infoTx"]}; font-weight: 600;">مجمّدة الآن</span><span>تنتهي ٢٢ ديسمبر</span></div>')
    val = group(f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;"><span style="font-size: 13px; line-height: 18px; color: {T["mut"]};">الصلاحية المتبقية</span>{u.badge("مجمّدة منذ ٩:٠٠ ص", "info", icon="snowflake")}</div>'
                f'<div style="display: flex; align-items: baseline; gap: 6px; margin-top: 4px; font-variant-numeric: tabular-nums;"><span style="font-size: 40px; line-height: 48px; font-weight: 700;">١٥</span><span style="font-size: 15px; color: {T["mut"]};">يومًا</span>'
                f'<span style="font-size: 40px; line-height: 48px; font-weight: 700; margin-inline-start: 6px;">٥</span><span style="font-size: 15px; color: {T["mut"]};">ساعات</span>'
                f'<span style="font-size: 40px; line-height: 48px; font-weight: 700; margin-inline-start: 6px;">٣٠</span><span style="font-size: 15px; color: {T["mut"]};">دقيقة</span></div>'
                f'<p style="margin: 2px 0 0; font-size: 14px; line-height: 21px; color: {T["label"]};">العدّاد متوقف عند هذه القيمة منذ انقطعت الخدمة، ويعود حين تعود.</p>{seg}')
    how = (f'<section style="display: flex; gap: 12px; padding: 14px 16px; border-radius: 16px; background: {T["infoBg"]}; border: 1px solid {T["infoBd"]};">'
           f'<span style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; background: #1570EF; color: #FFFFFF; flex-shrink: 0;">{ic("snowflake", 20)}</span>'
           f'<div style="flex: 1; min-width: 0;"><span style="display: block; font-size: 15px; line-height: 22px; font-weight: 600; color: {T["infoTx"]};">لا يضيع من باقتك شيء</span>'
           f'<span style="display: block; font-size: 13px; line-height: 19px; color: {T["label"]};">كل دقيقة انقطاع تُضاف إلى آخر باقتك. توقف العدّاد <b style="font-weight: 600; color: {T["fg"]};">ساعتين و٥ دقائق</b> حتى الآن.</span></div></section>')
    pbar = lambda pct: '<span style="width: 84px;">' + u.progress(pct, T['pri'], 6) + '</span>'
    use = group(f'<div style="display: flex; align-items: center; justify-content: space-between;"><span style="font-size: 15px; font-weight: 600;">باقة ٣٠ يومًا · ٢٠ جيجا</span><span style="font-size: 13px; color: {T["mut"]};">{ltr("050 ••• 2208")}</span></div>'
                f'<ul style="margin: 8px 0 0; padding: 0;">{lrow("database", "البيانات", "بقي ١٢٫٤ من ٢٠ جيجا", pbar(62))}{lrow("phone", "الدقائق", "بقي ٣٤٠ من ٥٠٠ دقيقة", pbar(68), True)}</ul>')
    inner = safe() + navbar('', '', navicon('bell', 'التنبيهات')) + body(big('باقتي', 'مسبق الدفع · سلطان') + banner + val + how + use) + tabbar('home')
    return root(inner)


# ---------------------------------------------------------------- 4 · service restored
def restored():
    hero = (f'<div style="display: flex; flex-direction: column; align-items: center; text-align: center; padding: 12px 8px 4px;">'
            f'<span style="display: flex; align-items: center; justify-content: center; width: 76px; height: 76px; border-radius: 9999px; background: {T["sa100"]}; box-shadow: 0 0 0 10px {T["priSub"]};">'
            f'<span style="display: flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: 9999px; background: {T["pri"]}; color: #FFFFFF;">{ic("check", 28, sw=3)}</span></span>'
            f'<h1 style="margin: 22px 0 0; font-size: 30px; line-height: 40px; font-weight: 700;">عادت الخدمة</h1>'
            f'<p style="margin: 4px 0 0; font-size: 15px; line-height: 22px; color: {T["mut"]};">دام الانقطاع ٤ ساعات، من ٩:٠٠ ص إلى ١:٠٠ م.</p></div>')
    amount = (f'<section style="padding: 18px 16px; border-radius: 16px; background: {T["pri"]}; color: #FFFFFF; text-align: center;">'
              f'<span style="display: block; font-size: 14px; line-height: 20px; color: rgba(255,255,255,0.86);">لم نحتسب عليك</span>'
              f'<span style="display: block; font-size: 44px; line-height: 54px; font-weight: 700;">٤ ساعات</span>'
              f'<span style="display: block; font-size: 14px; line-height: 20px; color: rgba(255,255,255,0.86);">خصم ٠٫٨٣ ر.س في فاتورة ديسمبر، دون طلب منك</span></section>')
    done = group(f'<h2 style="margin: 0; padding: 12px 0 4px; font-size: 13px; line-height: 18px; font-weight: 600; color: {T["mut"]};">ما فعلناه لك</h2><ul style="margin: 0; padding: 0;">'
                 f'{lrow("receipt-text", "سطر في فاتورتك", "فترة انقطاع غير محتسبة · ٤ ساعات", CHEV, tone="pri")}'
                 f'{lrow("file-badge", "شهادة انقطاع موثّقة", ltr("MZC-2026-004171") + " · جاهزة للمشاركة", CHEV, True, tone="pri")}</ul>', pad=0, style='padding: 0 16px;')
    fb = (f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 4px;"><span style="font-size: 14px; color: {T["mut"]};">هل كانت رسائلنا واضحة؟</span><span style="display: inline-flex; gap: 8px;">'
          f'<button type="button" aria-label="نعم، واضحة" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 9999px; border: 1px solid {T["border"]}; background: #FFFFFF; color: {T["label"]};">{ic("thumbs-up", 18)}</button>'
          f'<button type="button" aria-label="لا، غير واضحة" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 9999px; border: 1px solid {T["border"]}; background: #FFFFFF; color: {T["label"]};">{ic("thumbs-down", 18)}</button></span></div>')
    acts = f'<div style="display: flex; flex-direction: column; gap: 8px;">{pbtn("عرض شهادة الانقطاع", "default", "file-badge", "AppCertificate.dc.html")}{pbtn("عرض الفاتورة", "outline", "receipt-text", "AppBill.dc.html")}</div>'
    inner = safe() + navbar('', '', navicon('x', 'إغلاق')) + body(hero + amount + done + fb + '<div style="flex: 1;"></div>' + acts, gap=14, pad=f'0 16px {SAFE_B + 8}px')
    return root(inner)


# ---------------------------------------------------------------- 5 · bill with the line
def bill():
    def line(k, v, sub='', strong=False, hl=False):
        s = f'<span style="display: block; font-size: 12px; line-height: 17px; color: {T["priTx"] if hl else T["mut"]}; font-weight: 400;">{sub}</span>' if sub else ''
        st = f'background: {T["priSub"]}; border: 1px solid {T["sa200"]}; border-radius: 12px; padding: 10px 12px; margin: 4px -12px;' if hl else f'padding: 10px 0; border-bottom: 1px solid {T["muted"]};'
        if strong:
            st = 'padding: 12px 0 0;'
        mark = f'<span style="display: flex; margin-top: 2px; color: {T["pri"]};">{ic("scale", 16)}</span>' if hl else ''
        return (f'<div style="display: flex; align-items: flex-start; gap: 8px; {st}">{mark}<span style="flex: 1; min-width: 0; font-size: {16 if strong else 15}px; line-height: 22px; font-weight: {700 if strong else (600 if hl else 400)}; color: {T["priTx"] if hl else T["fg"]};">{k}{s}</span>'
                f'<span style="font-size: {18 if strong else 15}px; line-height: 22px; font-weight: {700 if strong else (600 if hl else 500)}; color: {T["priTx"] if hl else T["fg"]}; font-variant-numeric: tabular-nums; white-space: nowrap;">{v}</span></div>')
    head = group(f'<div style="display: flex; align-items: center; justify-content: space-between;"><span style="font-size: 13px; line-height: 18px; color: {T["mut"]};">المبلغ المستحق</span>{u.badge("تستحق ١ يناير", "neutral", icon="calendar-clock")}</div>'
                 f'<div style="display: flex; align-items: baseline; gap: 6px; margin-top: 2px;"><span style="font-size: 40px; line-height: 50px; font-weight: 700; font-variant-numeric: tabular-nums;">١٧١٫٥٥</span><span style="font-size: 16px; color: {T["mut"]};">ر.س</span></div>'
                 f'<span style="display: block; font-size: 13px; line-height: 18px; color: {T["mut"]};">مفوتر ١٥٠ · {ltr("055 ••• 4471")} · ١–٣١ ديسمبر ٢٠٢٦</span>')
    det = group(f'<h2 style="margin: 0 0 2px; font-size: 13px; line-height: 18px; font-weight: 600; color: {T["mut"]};">تفاصيل الفاتورة</h2>'
                f'{line("الاشتراك الشهري", "١٥٠٫٠٠", "مفوتر ١٥٠")}'
                f'{line("فترة انقطاع غير محتسبة · ٤ ساعات", "٠٫٨٣ −", "٧ ديسمبر، ٩:٠٠ ص – ١:٠٠ م · حي الياسمين", hl=True)}'
                f'{line("المجموع قبل الضريبة", "١٤٩٫١٧")}{line("ضريبة القيمة المضافة ١٥٪", "٢٢٫٣٨")}{line("الإجمالي", "١٧١٫٥٥ ر.س", strong=True)}')
    calc = group(f'<div style="display: flex; align-items: flex-start; gap: 12px;"><span style="display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 9px; background: {T["muted"]}; color: {T["label"]}; flex-shrink: 0;">{ic("calculator", 18)}</span>'
                 f'<div style="flex: 1; min-width: 0;"><span style="display: block; font-size: 15px; line-height: 22px; font-weight: 600;">كيف حُسب الخصم؟</span>'
                 f'<span style="display: block; font-size: 13px; line-height: 20px; color: {T["label"]};">١٥٠ ر.س ÷ ٧٢٠ ساعة في الشهر × ٤ ساعات انقطاع = ٠٫٨٣ ر.س. قُيّد تلقائيًا عند عودة الخدمة.</span>'
                 f'<a href="AppCertificate.dc.html" style="display: inline-flex; align-items: center; gap: 4px; margin-top: 6px; font-size: 14px; font-weight: 600; color: {T["pri"]};">شهادة الانقطاع{ic("chevron-left", 16)}</a></div></div>')
    inner = (safe() + navbar('فاتورة ديسمبر', 'الفواتير', navicon('download', 'تنزيل الفاتورة PDF')) + body(head + det + calc + '<div style="flex: 1;"></div>' + pbtn('سداد الفاتورة', 'default', 'credit-card'), pad='8px 16px 12px') + tabbar('bill', False))
    return root(inner)


# ---------------------------------------------------------------- 6 · certificate with QR
def certificate():
    row = lambda k, v, last=False: (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; {"" if last else "border-bottom: 1px solid " + T["muted"] + ";"} font-size: 14px; line-height: 20px;"><span style="color: {T["mut"]};">{k}</span><span style="font-weight: 600; text-align: end;">{v}</span></div>')
    card = (f'<article aria-label="شهادة انقطاع خدمة" style="border-radius: 20px; background: #FFFFFF; box-shadow: {T["e3"]}; overflow: hidden;">'
            f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; background: {T["pri"]}; color: #FFFFFF;"><div style="display: flex; align-items: center; gap: 10px;">'
            f'<span style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 10px; background: rgba(255,255,255,0.18);">{ic("radio-tower", 18)}</span>'
            f'<div><span style="display: block; font-size: 15px; line-height: 20px; font-weight: 700;">شهادة انقطاع خدمة</span><span style="display: block; font-size: 12px; line-height: 16px; color: rgba(255,255,255,0.85);">مشغّل تجريبي · بيانات محاكاة</span></div></div>'
            f'<span style="display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 9px; border-radius: 9999px; background: #FFFFFF; color: {T["priTx"]}; font-size: 12px; font-weight: 600;">{ic("badge-check", 13)}موثّقة</span></div>'
            f'<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 18px 16px 6px;"><span style="display: flex; padding: 10px; border-radius: 14px; border: 1px solid {T["border"]}; background: #FFFFFF;">{qr_svg("cert", 148)}</span>'
            f'<span style="font-size: 13px; line-height: 18px; color: {T["mut"]};">امسح الرمز للتحقق من الشهادة</span></div>'
            f'<div style="padding: 4px 16px 6px;">{row("رقم الشهادة", ltr("MZC-2026-004171"))}{row("الخط", ltr("055 ••• 4471"))}{row("المنطقة", "حي الياسمين، الرياض")}'
            f'{row("من", "الاثنين ٧ ديسمبر ٢٠٢٦ · ٩:٠٠ ص")}{row("إلى", "الاثنين ٧ ديسمبر ٢٠٢٦ · ١:٠٠ م")}{row("المدة", "٤ ساعات", True)}</div>'
            f'<p style="margin: 0; padding: 10px 16px 14px; background: {T["g50"]}; border-top: 1px solid {T["muted"]}; font-size: 12px; line-height: 18px; color: {T["mut"]};">تثبت انقطاع الخدمة عن الخط، ولا تثبت ما كان يفعله صاحبه. رقم الحالة {ltr("INC-2026-1207-004")}.</p></article>')
    acts = f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">{pbtn("مشاركة", "default", "share")}{pbtn("حفظ PDF", "outline", "download")}</div>'
    inner = safe() + navbar('شهادة الانقطاع', 'رجوع', navicon('link', 'نسخ رابط التحقق')) + body(card + '<div style="flex: 1;"></div>' + acts, pad=f'8px 16px {SAFE_B + 8}px')
    return root(inner)


# ---------------------------------------------------------------- 7 · SMS for lines without the app
def sms():
    bub = lambda s: f'<div style="align-self: flex-start; max-width: 84%; padding: 10px 14px; border-radius: 20px 20px 6px 20px; background: #E9E9EB; color: #0D121C; font-size: 16px; line-height: 24px;">{s}</div>'
    link = lambda s: f'<span dir="ltr" style="unicode-bidi: isolate; color: #1570EF; text-decoration: underline;">{s}</span>'
    head = (f'{safe()}<div style="flex-shrink: 0; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 0 10px 10px; border-bottom: 1px solid {T["border"]}; background: {T["g50"]}; margin-top: -{SAFE_T}px; padding-top: {SAFE_T}px;">'
            f'<a href="#" aria-label="رجوع إلى الرسائل" style="justify-self: start; display: inline-flex; align-items: center; height: 44px; color: #1570EF;">{ic("chevron-right", 24)}</a>'
            f'<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;"><span style="display: flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 9999px; background: #1B8354; color: #FFFFFF;">{ic("radio-tower", 22)}</span>'
            f'<span style="font-size: 12px; line-height: 16px; font-weight: 500;">مشغّل تجريبي</span></div><span></span></div>')
    thread = (f'<main style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding: 14px 14px 8px; background: #FFFFFF; overflow: hidden;">'
              f'<span style="align-self: center; font-size: 12px; line-height: 16px; color: {T["mut"]};">رسالة نصية · اليوم ١:٠٠ م</span>'
              f'{bub("انقطعت الخدمة في حيّك اليوم من ٩:٠٠ ص إلى ١:٠٠ م بسبب قطع كيبل، وتعذّر إبلاغك وقتها لأن خطك كان بلا شبكة.")}'
              f'{bub("عادت الخدمة. لم نحتسب عليك ٤ ساعات، ومددنا صلاحية باقتك. شهادة الانقطاع: " + link("op.example/c/4172"))}'
              f'<span style="align-self: flex-start; padding: 0 8px; font-size: 12px; line-height: 16px; color: {T["mut"]};">١:٠٠ م</span>'
              f'<div style="flex: 1;"></div><div style="display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 14px; background: {T["g50"]}; font-size: 13px; line-height: 19px; color: {T["label"]};">'
              f'<span style="display: flex; margin-top: 1px; color: {T["mut"]};">{ic("info", 16)}</span><span>الخطوط التي لا تطبيق لها ولا Wi-Fi تصلها الرسالة نفسها عند عودة الشبكة: ٨ خطوط في هذا العطل.</span></div></main>')
    foot = (f'<div style="flex-shrink: 0; padding: 8px 14px {SAFE_B + 6}px; background: #FFFFFF;"><div style="display: flex; align-items: center; height: 38px; box-sizing: border-box; padding: 0 14px; border-radius: 9999px; border: 1px solid {T["g300"]}; font-size: 15px; color: {T["faint"]};">لا يمكن الرد على هذا المرسل</div></div>')
    return root(head + thread + foot, '#FFFFFF')


# ---------------------------------------------------------------- verify (mobile web)
def verify(ok=True):
    bar = (f'<div style="flex-shrink: 0; padding: 8px 12px {SAFE_B}px; background: {T["g50"]}; border-top: 1px solid {T["border"]};"><div style="display: flex; align-items: center; gap: 8px; height: 44px; box-sizing: border-box; padding: 0 14px; border-radius: 12px; background: #FFFFFF; box-shadow: {T["e2"]}; color: {T["label"]};">'
           f'<span style="display: flex; color: {T["mut"]};">{ic("lock", 14)}</span><span dir="ltr" style="flex: 1; text-align: center; font-size: 15px;">verify.operator.example</span><span style="display: flex; color: {T["mut"]};">{ic("rotate-cw", 16)}</span></div></div>')
    brand = (f'<header style="display: flex; align-items: center; gap: 10px; padding: 10px 16px 12px; border-bottom: 1px solid {T["border"]}; background: #FFFFFF;">'
             f'<span style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 10px; background: {T["pri"]}; color: #FFFFFF;">{ic("radio-tower", 18)}</span>'
             f'<div style="flex: 1;"><span style="display: block; font-size: 15px; line-height: 20px; font-weight: 700;">مشغّل تجريبي</span><span style="display: block; font-size: 12px; line-height: 16px; color: {T["mut"]};">التحقق من شهادات الانقطاع</span></div>{u.badge("بيانات محاكاة", "warn")}</header>')
    row = lambda k, v, last=False: (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; {"" if last else "border-bottom: 1px solid " + T["muted"] + ";"} font-size: 14px; line-height: 20px;"><span style="color: {T["mut"]};">{k}</span><span style="font-weight: 600; text-align: end;">{v}</span></div>')
    if ok:
        hero = (f'<section style="display: flex; flex-direction: column; align-items: center; text-align: center; padding: 20px 16px; border-radius: 16px; background: {T["successBg"]}; border: 1px solid {T["successBd"]};">'
                f'<span style="display: flex; align-items: center; justify-content: center; width: 60px; height: 60px; border-radius: 9999px; background: {T["success"]}; color: #FFFFFF;">{ic("badge-check", 32)}</span>'
                f'<h1 style="margin: 12px 0 0; font-size: 26px; line-height: 36px; font-weight: 700; color: {T["successTx"]};">شهادة موثّقة</h1>'
                f'<p style="margin: 2px 0 0; font-size: 14px; line-height: 21px; color: {T["label"]};">صدرت عن مشغّل تجريبي، ولم يتغير فيها شيء منذ صدورها.</p></section>')
        det = group(f'{row("رقم الشهادة", ltr("MZC-2026-004171"))}{row("الخط", ltr("055 ••• 4471"))}{row("المنطقة", "حي الياسمين، الرياض")}'
                    f'{row("بداية الانقطاع", "٧ ديسمبر ٢٠٢٦ · ٩:٠٠ ص")}{row("نهاية الانقطاع", "٧ ديسمبر ٢٠٢٦ · ١:٠٠ م")}{row("المدة", "٤ ساعات")}{row("صدرت", "٧ ديسمبر ٢٠٢٦ · ١:٠٢ م", True)}', style='padding: 6px 16px;')
        sig = group(f'<ul style="margin: 0; padding: 0;">{lrow("shield-check", "التوقيع الرقمي سليم", ltr("9f2c…a41b") + " · فُحص الآن، ١:٠٤ م", "", True, tone="pri")}</ul>', pad=0, style='padding: 2px 16px;')
        note = f'<p style="margin: 0; padding: 0 4px; font-size: 12px; line-height: 18px; color: {T["mut"]};">تثبت هذه الشهادة انقطاع الخدمة عن الخط، ولا تثبت ما كان يفعله صاحبه. لا تعرض الصفحة رقم الخط كاملًا ولا اسم صاحبه.</p>'
        content = hero + det + sig + note
    else:
        hero = (f'<section style="display: flex; flex-direction: column; align-items: center; text-align: center; padding: 20px 16px; border-radius: 16px; background: {T["dangerBg"]}; border: 1px solid {T["dangerBd"]};">'
                f'<span style="display: flex; align-items: center; justify-content: center; width: 60px; height: 60px; border-radius: 9999px; background: {T["danger"]}; color: #FFFFFF;">{ic("shield-x", 32)}</span>'
                f'<h1 style="margin: 12px 0 0; font-size: 26px; line-height: 36px; font-weight: 700; color: {T["dangerTx"]};">شهادة غير صالحة</h1>'
                f'<p style="margin: 2px 0 0; font-size: 14px; line-height: 21px; color: {T["label"]};">لا توجد عندنا شهادة بهذا الرقم، أو أن بياناتها عُدّلت بعد صدورها. لا تعتمد عليها.</p></section>')
        det = group(f'{row("الرقم الذي فُحص", ltr("MZC-2026-004I7I"))}{row("وقت الفحص", "٧ ديسمبر ٢٠٢٦ · ١:٠٦ م")}{row("النتيجة", "التوقيع الرقمي لا يطابق", True)}', style='padding: 6px 16px;')
        tips = group(f'<h2 style="margin: 0; padding: 12px 0 2px; font-size: 13px; line-height: 18px; font-weight: 600; color: {T["mut"]};">ماذا تفعل الآن؟</h2><ul style="margin: 0; padding: 0;">'
                     f'{lrow("scan-qr-code", "امسح الرمز من الشهادة نفسها", "لا من صورة مقصوصة أو معاد كتابتها")}'
                     f'{lrow("link", "اطلب الرابط الأصلي من صاحبها", "يرسله من تطبيق المشغّل بضغطة واحدة", "", True)}</ul>', pad=0, style='padding: 0 16px;')
        manual = (f'<section style="display: flex; flex-direction: column; gap: 8px;"><label for="vnum" style="padding: 0 4px; font-size: 14px; line-height: 20px; font-weight: 500; color: {T["label"]};">أو أدخل رقم الشهادة</label>'
                  f'<div style="display: flex; gap: 8px;"><input id="vnum" dir="ltr" value="" placeholder="MZC-2026-000000" style="flex: 1; min-width: 0; height: 48px; box-sizing: border-box; padding: 0 14px; border-radius: 12px; border: 1px solid {T["g300"]}; background: #FFFFFF; font-family: inherit; font-size: 16px; color: {T["fg"]};">'
                  f'<button type="button" style="height: 48px; padding: 0 20px; border-radius: 12px; border: 1px solid {T["pri"]}; background: {T["pri"]}; color: #FFFFFF; font-size: 16px; font-weight: 600;">تحقق</button></div></section>')
        content = hero + det + tips + manual
    inner = safe() + brand + body(content, pad='16px') + bar
    return root(inner)


P = dict(row='p', w=W, h=H, radius=44)
SCREENS = [
    dict(file='AppPush.dc.html', title='١ · إشعار العطل · شاشة القفل ٩:٠٥ ص', doc='تطبيق العميل — إشعار العطل', fn=push, **P),
    dict(file='AppStatus.dc.html', title='٢ · حالة العطل · ١١:٠٥ ص', doc='تطبيق العميل — حالة العطل', fn=status, **P),
    dict(file='AppFrozen.dc.html', title='٣ · مسبق الدفع · الصلاحية مجمّدة', doc='تطبيق العميل — الصلاحية مجمّدة', fn=frozen, **P),
    dict(file='AppRestored.dc.html', title='٤ · عادت الخدمة · لم نحتسب ٤ ساعات', doc='تطبيق العميل — عادت الخدمة', fn=restored, **P),
    dict(file='AppBill.dc.html', title='٥ · الفاتورة وفيها السطر', doc='تطبيق العميل — الفاتورة', fn=bill, **P),
    dict(file='AppCertificate.dc.html', title='٦ · شهادة الانقطاع برمز QR', doc='تطبيق العميل — شهادة الانقطاع', fn=certificate, **P),
    dict(file='AppSms.dc.html', title='٧ · رسالة SMS لمن لا تطبيق له', doc='العميل — رسالة SMS عند العودة', fn=sms, **P),
    dict(file='VerifyValid.dc.html', title='التحقق · موثّقة', doc='التحقق من شهادة — موثّقة', fn=lambda: verify(True), row='v', w=W, h=H, radius=44),
    dict(file='VerifyInvalid.dc.html', title='التحقق · غير صالحة', doc='التحقق من شهادة — غير صالحة', fn=lambda: verify(False), row='v', w=W, h=H, radius=44),
]
