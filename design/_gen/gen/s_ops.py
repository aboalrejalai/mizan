# -*- coding: utf-8 -*-
import random
from lib import *
from s_dash import legend
from s_inc import sub


# ---------------------------------------------------------------- live map
def livemap(t=LIGHT):
    u = UI(t)
    view = 'live'
    V = PTS[view]
    pins = ''.join(u.dot(view, k, size=26) for k in V['pts'] if k[0] in 'kf')
    random.seed(11)
    for key, n, r in (('t1', 17, 80), ('t2', 16, 74), ('t3', 12, 70)):
        cx, cy = V['pts'][key]
        for _ in range(n):
            while True:
                dx, dy = random.uniform(-r, r), random.uniform(-r, r)
                if dx * dx + dy * dy < r * r and dx * dx + dy * dy > 500:
                    break
            pins += (f'<span aria-hidden="true" style="position: absolute; left: {(cx + dx) / V["w"] * 100:.2f}%; top: {(cy + dy) / V["h"] * 100:.2f}%; width: 8px; height: 8px; box-sizing: border-box; '
                     f'border-radius: 9999px; background: {t["danger"]}; border: 1.5px solid #FFFFFF; transform: translate(-50%, -50%);"></span>')
    pins += u.pin(view, 't1', 'YSM-014', 'radio-tower', 'danger', '١٧') + u.pin(view, 't2', 'YSM-017', 'radio-tower', 'danger', '١٦') + u.pin(view, 't3', 'YSM-021', 'radio-tower', 'danger', '١٢')
    pins += u.pin(view, 'cut', 'قطع الكيبل', 'unplug', 'danger', selected=True)
    pins += u.pin(view, 'maint', 'صيانة مجدولة · ١:٠٠ ص', 'wrench', 'warn', '٨٦')

    def lay(icon, lab, n, on=True, color=None):
        return (f'<div style="display: flex; align-items: center; gap: 10px; height: 36px;"><span style="display: flex; color: {color or t["mut"]};">{ic(icon, 16)}</span><span style="flex: 1; font-size: 14px;">{lab}</span>'
                f'<span style="font-size: 12px; color: {t["mut"]}; font-variant-numeric: tabular-nums;">{n}</span>{u.switch(on, lab)}</div>')
    layers = (f'<div style="position: absolute; top: 12px; right: 12px; width: 264px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; padding: 12px 16px 14px; border-radius: 12px; background: {t["card"]}; border: 1px solid {t["border"]}; box-shadow: {t["e3"]};">'
              f'{u.select("الرياض · القطاع الشمالي", "100%", "map-pin")}'
              f'<div style="display: flex; align-items: center; justify-content: space-between; padding-top: 4px;"><h2 style="margin: 0; font-size: 14px; font-weight: 600;">الطبقات</h2><span style="font-size: 12px; color: {t["mut"]};">٥ من ٦ ظاهرة</span></div>'
              f'<div style="display: flex; flex-direction: column;">{lay("radio-tower", "الأبراج", "٤٢", True, t["pri"])}{lay("triangle-alert", "الأعطال النشطة", "١", True, t["danger"])}{lay("circle-dot", "منطقة التأثر", "١", True, t["danger"])}'
              f'{lay("smartphone", "الخطوط المتأثرة", "٤٥", True, t["danger"])}{lay("cable", "مسارات الألياف", "١", True, t["info"])}{lay("wrench", "الصيانة المجدولة", "١", True, t["warn"])}{lay("chart-column", "كثافة الشكاوى", "—", False)}</div></div>')

    tw = lambda i, n, d: (f'<div style="display: flex; align-items: center; gap: 10px; padding: 10px 0; border-top: 1px solid {t["border"]};"><span style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: {t["dangerBg"]}; color: {t["dangerTx"]};">{ic("radio-tower", 16)}</span>'
                          f'<span style="flex: 1; min-width: 0;"><span style="display: block; font-weight: 600;">{ltr("RUH-" + i)}</span><span style="display: block; font-size: 12px; color: {t["mut"]};">{d}</span></span><span style="font-weight: 600;">{n} <span style="font-size: 12px; font-weight: 400; color: {t["mut"]};">خطًا</span></span></div>')
    kv = lambda k, v: f'<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 13px; line-height: 22px;"><span style="color: {t["mut"]};">{k}</span><span style="font-weight: 500;">{v}</span></div>'
    sheet = (f'<aside aria-label="العطل المحدد" style="position: absolute; top: 12px; left: 12px; bottom: 12px; width: 324px; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px; padding: 16px; border-radius: 12px; background: {t["card"]}; border: 1px solid {t["border"]}; box-shadow: {t["e5"]};">'
             f'<div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;"><div><div style="display: flex; gap: 6px; margin-bottom: 8px;">{u.badge("قيد الإصلاح", "warn", dot=True)}{u.badge("مرتفعة", "danger", dot=True)}</div>'
             f'<h2 style="margin: 0; font-size: 18px; line-height: 26px; font-weight: 700;">قطع كيبل ألياف</h2><p style="margin: 2px 0 0; font-size: 13px; color: {t["mut"]};">حي الياسمين · {ltr("INC-1207-004")}</p></div>'
             f'<button type="button" aria-label="إغلاق اللوحة" style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: {t["mut"]};">{ic("x", 16)}</button></div>'
             f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;">'
             + ''.join(f'<div style="padding: 8px 10px; border-radius: 10px; background: {t["g50"]}; border: 1px solid {t["border"]};"><span style="display: block; font-size: 16px; line-height: 24px; font-weight: 700;">{v}</span><span style="display: block; font-size: 11px; line-height: 16px; color: {t["mut"]};">{l}</span></div>' for v, l in (('٤٥', 'خطًا متأثرًا'), ('٢ س ٥ د', 'منذ الرصد'), ('٨٢٪', 'وصلهم الإبلاغ')))
             + f'</div><div style="display: flex; flex-direction: column;">{kv("السبب", "قطع كيبل · مقاول حفر")}{kv("بدأ", "اليوم ٩:٠٠ ص")}{kv("العودة المتوقعة", "١٢:٠٠–١:٠٠ م")}{kv("الفريق الميداني", "في الموقع منذ ٩:٤٠ ص")}{kv("التحديث القادم", "عند عودة الخدمة")}</div>'
             f'<div><h3 style="margin: 0 0 4px; font-size: 13px; font-weight: 600; color: {t["mut"]};">الأبراج المتوقفة</h3>{tw("YSM-014", "١٧", "غرب طريق الملك عبدالعزيز")}{tw("YSM-017", "١٦", "شارع الفجر")}{tw("YSM-021", "١٢", "جنوب الحي")}</div>'
             f'<div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px;">{u.btn("تفاصيل العطل", "default", None, href="IncidentLive.dc.html", icon_end="chevron-left", full=True)}'
             f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">{u.btn("أرسل تحديثًا", "outline", "send", full=True)}{u.btn("الخطوط", "outline", "smartphone", href="Lines.dc.html", full=True)}</div></div></aside>')
    lg = legend(u, [(t['dangerBg'], t['danger'], 'منطقة تأثر'), (t['warnBg'], t['warn'], 'صيانة مجدولة'), ('dot', t['danger'], 'برج متوقف'), ('dot', t['pri'], 'برج يعمل'), ('line', t['info'], 'ليف سليم'), ('dash', t['danger'], 'ليف مقطوع')])
    bar = (f'<div style="position: absolute; bottom: 12px; right: 12px; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; left: 348px; box-sizing: border-box; padding: 10px 14px; border-radius: 12px; background: {t["card"]}; border: 1px solid {t["border"]}; box-shadow: {t["e3"]};">'
           f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600;"><span style="width: 8px; height: 8px; border-radius: 9999px; background: {t["success"]};"></span>مباشر · ١١:٠٥ ص</span>'
           f'<span style="font-size: 13px; color: {t["mut"]};">٤٢ برجًا: ٣٩ يعمل، ٣ متوقفة</span>{lg}</div>')
    ctrl = u.map_ctrl().replace('left: 12px; top: 12px;', 'left: 348px; top: 12px;')
    mp = u.mapbox(view, pins + ctrl + layers + sheet + bar, 'خريطة شمال الرياض الحية: الأبراج، عطل حي الياسمين، ومنطقة صيانة مجدولة في حي الندى', radius=0, border=False).replace('left: 8px; bottom: 8px;', 'left: 348px; bottom: 64px;')
    return u.shell('map', [('ميزان', 'Main.dc.html'), 'الخريطة الحية'], mp, pad=0)


# ---------------------------------------------------------------- affected lines
def lines(t=LIGHT):
    u = UI(t)
    post = u.badge('مفوتر', 'neutral', icon='receipt')
    pre = u.badge('مسبق الدفع', 'info', icon='wallet')
    chn = lambda i, l, tm: f'<span style="display: inline-flex; align-items: center; gap: 6px;"><span style="display: flex; color: {t["mut"]};">{ic(i, 14)}</span>{l}</span>' + sub(t, tm)
    rep = lambda n: (f'<span style="color: {t["mut"]};">مرة واحدة</span>' if n == 1 else u.badge(('انقطاعان' if n == 2 else '٣ انقطاعات') + ' · ٣٠ يومًا', 'danger' if n > 2 else 'warn', icon='repeat'))
    cert = lambda c: f'<a class="lk" href="Certificates.dc.html" style="display: inline-flex; align-items: center; gap: 6px; color: {t["pri"]}; font-weight: 500;">{ic("file-badge", 14)}{ltr(c)}</a>'
    data = [
        ('055 ••• 4471', 0, 'مفوتر ١٥٠', 'YSM-014', ('smartphone', 'التطبيق', '٩:٠٥ ص'), '٤ ساعات غير محتسبة', 'فاتورة ديسمبر', 1, 'MZC-004171'),
        ('050 ••• 2208', 1, 'باقة ٣٠ يومًا', 'YSM-017', ('mail', 'البريد', '٩:٠٥ ص'), 'تمديد ٤ ساعات', 'حتى ١٩ ديسمبر ٥:٤٢ م', 2, 'MZC-004172'),
        ('053 ••• 9015', 0, 'مفوتر ٢٥٠', 'YSM-014', ('smartphone', 'التطبيق', '٩:٠٥ ص'), '٤ ساعات غير محتسبة', 'فاتورة ديسمبر', 1, 'MZC-004173'),
        ('056 ••• 3340', 1, 'باقة ٧ أيام', 'YSM-021', ('message-square', 'SMS عند العودة', '١:٠٠ م'), 'تمديد ٤ ساعات', 'حتى ١١ ديسمبر ١٠:١٥ ص', 1, 'MZC-004174'),
        ('054 ••• 7726', 0, 'مفوتر ١٥٠', 'YSM-017', ('smartphone', 'التطبيق', '٩:٠٥ ص'), '٤ ساعات غير محتسبة', 'فاتورة ديسمبر', 3, 'MZC-004175'),
        ('059 ••• 1183', 0, 'مفوتر أعمال ٤٠٠', 'YSM-021', ('mail', 'البريد', '٩:٠٥ ص'), '٤ ساعات غير محتسبة', 'فاتورة ديسمبر', 1, 'MZC-004176'),
        ('050 ••• 6402', 1, 'باقة ٣٠ يومًا', 'YSM-014', ('smartphone', 'التطبيق', '٩:٠٥ ص'), 'تمديد ٤ ساعات', 'حتى ٢ يناير ٨:٠٠ م', 1, 'MZC-004177'),
        ('058 ••• 5599', 0, 'مفوتر ٢٥٠', 'YSM-017', ('message-square', 'SMS عند العودة', '١:٠٠ م'), '٤ ساعات غير محتسبة', 'فاتورة ديسمبر', 1, 'MZC-004178'),
        ('055 ••• 0937', 1, 'باقة ٧ أيام', 'YSM-017', ('smartphone', 'التطبيق', '٩:٠٥ ص'), 'تمديد ٤ ساعات', 'حتى ٩ ديسمبر ١٠:٣٠ م', 2, 'MZC-004179'),
        ('053 ••• 2864', 0, 'مفوتر ١٥٠', 'YSM-021', ('smartphone', 'التطبيق', '٩:٠٥ ص'), '٤ ساعات غير محتسبة', 'فاتورة ديسمبر', 1, 'MZC-004180'),
    ]
    rows = []
    for num, typ, plan, tower, c, ent, post_to, r, ce in data:
        rows.append([f'<span style="font-weight: 600;">{ltr(num)}</span>', pre if typ else post, plan, ltr(tower), chn(*c),
                     f'<span style="font-weight: 500;">{ent}</span>', f'<span style="display: inline-flex; align-items: center; gap: 6px; color: {t["successTx"]};">{ic("check", 14)}{post_to}</span>', rep(r), cert(ce)])
    tb = u.table(['الخط', 'النوع', 'الباقة', 'البرج', 'الإبلاغ', 'الاستحقاق', 'القيد', 'التكرار', 'الشهادة'], rows, foot=u.pager('عرض ١–١٠ من ٤٥ خطًا'))

    def stat(label, value, s, icon):
        return (f'<div style="flex: 1 1 180px; display: flex; flex-direction: column; gap: 2px; padding: 14px 20px; min-width: 0;"><span style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; color: {t["mut"]};">{ic(icon, 14)}{label}</span>'
                f'<span style="font-size: 22px; line-height: 30px; font-weight: 700;">{value}</span><span style="font-size: 12px; line-height: 18px; color: {t["mut"]};">{s}</span></div>')
    dv = f'<span aria-hidden="true" style="width: 1px; background: {t["border"]};"></span>'
    strip = (f'<div style="display: flex; flex-wrap: wrap; border-radius: 12px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]};">'
             + dv.join([stat('الخطوط المتأثرة', '٤٥', 'في عطل حي الياسمين', 'smartphone'), stat('مفوتر', '٢٨', '١١٢ ساعة لم تُحتسب', 'receipt'), stat('مسبق الدفع', '١٧', '٦٨ ساعة تمديد صلاحية', 'wallet'),
                        stat('أُدّي حقها', '٤٥ من ٤٥', 'تلقائيًا، دون شكوى', 'scale'), stat('تكرر عليها الانقطاع', '٣', 'خلال ٣٠ يومًا', 'repeat')]) + '</div>')
    tabs = u.tabs(['الكل <span style="opacity: 0.7;">٤٥</span>', 'مفوتر <span style="opacity: 0.7;">٢٨</span>', 'مسبق الدفع <span style="opacity: 0.7;">١٧</span>', 'متكرر <span style="opacity: 0.7;">٣</span>'], 0)
    bar = (f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">{tabs}<span style="flex: 1;"></span>{u.inp("ابحث بآخر ٤ أرقام", width="220px", icon="search", idx="q")}{u.select("كل الأبراج", 140, "radio-tower")}{u.select("كل قنوات الإبلاغ", 170, "bell-ring")}</div>')
    priv = u.alert('الأرقام مقنّعة', 'تظهر آخر أربعة أرقام فقط. كشف الرقم كاملًا يتطلب صلاحية «دعم العملاء» ويُسجَّل في سجل التدقيق.', 'neutral', 'lock')
    head = u.page_head('smartphone', 'الخطوط المتأثرة', 'حالة لكل خط: ما وصله، وما استحقه، وهل تكرر عليه الانقطاع.',
                       u.select('INC-1207-004 · حي الياسمين', 250, 'triangle-alert') + u.btn('تصدير', 'outline', 'download'))
    content = head + strip + bar + u.card(tb, flush=True, pad=0, style='padding-bottom: 12px;') + priv
    return u.shell('lines', [('ميزان', 'Main.dc.html'), 'الخطوط المتأثرة'], content)


# ---------------------------------------------------------------- message centre
def phone_sms(t, bubbles, sender='مشغّل تجريبي', w=300, h=560):
    """A neutral phone outline with a message thread; used for message previews."""
    bs = ''.join(f'<div style="align-self: flex-start; max-width: 86%; padding: 10px 12px; border-radius: 18px 18px 4px 18px; background: #E9E9EB; color: #0D121C; font-size: 14px; line-height: 22px;"{" dir=ltr" if en else ""}>{b}</div>'
                 f'<span style="align-self: flex-start; font-size: 11px; color: #6B7280; margin-top: -4px; padding: 0 6px;">{tm}</span>' for b, tm, en in bubbles)
    return (f'<div style="width: {w}px; max-width: 100%; height: {h}px; box-sizing: border-box; padding: 10px; border-radius: 44px; background: #0D121C; box-shadow: {t["e5"]}; margin: 0 auto;">'
            f'<div style="height: 100%; box-sizing: border-box; border-radius: 34px; background: #FFFFFF; overflow: hidden; display: flex; flex-direction: column;">'
            f'<div style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 30px 12px 10px; border-bottom: 1px solid #E5E7EB; background: #F9FAFB;">'
            f'<span style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 9999px; background: #1B8354; color: #FFFFFF;">{ic("radio-tower", 20)}</span>'
            f'<span style="font-size: 12px; font-weight: 600; color: #0D121C;">{sender}</span></div>'
            f'<div style="flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 14px 12px; direction: rtl;"><span style="align-self: center; font-size: 11px; color: #6B7280;">اليوم ٩:٠٥ ص</span>{bs}</div>'
            f'<div style="display: flex; align-items: center; gap: 8px; padding: 8px 12px 16px;"><span style="flex: 1; height: 32px; box-sizing: border-box; border-radius: 9999px; border: 1px solid #D2D6DB; padding: 0 12px; display: flex; align-items: center; font-size: 12px; color: #6B7280;">لا يمكن الرد على هذا المرسل</span></div></div></div>')


def messages(t=LIGHT):
    u = UI(t)

    def tpl(name, when, on=False, icon='bell-ring'):
        return (f'<li style="list-style: none;"><button type="button" aria-pressed="{"true" if on else "false"}" style="position: relative; display: flex; align-items: flex-start; gap: 10px; width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 1px solid {t["sa200"] if on else "transparent"}; '
                f'background: {t["priSub"] if on else "transparent"}; color: {t["fg"]}; text-align: start;"><span style="display: flex; margin-top: 2px; color: {t["pri"] if on else t["mut"]};">{ic(icon, 16)}</span>'
                f'<span style="flex: 1; min-width: 0;"><span style="display: block; font-size: 14px; font-weight: {600 if on else 500};">{name}</span><span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{when}</span></span></button></li>')
    tl = (f'<ul style="margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px;">{tpl("الإبلاغ الأول", "بعد التحقق من العطل، خلال ٥ دقائق", True)}{tpl("التحديث الدوري", "في الموعد المعلن، حتى دون جديد", icon="refresh-cw")}'
          f'{tpl("عودة الخدمة", "مع الاستحقاق ورابط الشهادة", icon="check-check")}{tpl("الإبلاغ المؤجّل", "لمن لم تصله رسالة أثناء العطل", icon="clock")}'
          f'{tpl("صيانة مجدولة", "قبل الموعد بست ساعات على الأقل", icon="calendar-clock")}{tpl("تصحيح تنبيه خاطئ", "اعتذار وتوضيح خلال ١٠ دقائق", icon="undo-2")}</ul>')
    tcard = u.card(tl, 'القوالب', '٦ قوالب · بالعربية والإنجليزية', pad=16, gap=12, style='flex: 1 1 250px;')

    var = lambda s: f'<span style="display: inline-block; padding: 0 6px; margin: 0 1px; border-radius: 6px; background: {t["priTint"]}; color: {t["priTx"]}; font-size: 13px; font-weight: 500;">{s}</span>'
    ta = lambda body, d='rtl', lab='': (f'<div role="textbox" aria-label="{lab}" dir="{d}" style="min-height: 132px; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]}; font-size: 14px; line-height: 26px;">{body}</div>')
    ar_t = ta(f'نعلم بوجود عطل في حيّك. السبب: {var("السبب")}. الإصلاح المتوقع بين {var("من")} و{var("إلى")}. التحديث القادم {var("التحديث القادم")}. بدائل الاتصال: {var("رابط البدائل")}', lab='نص الرسالة بالعربية')
    en_t = ta(f'We know there is an outage in your area. Cause: {var("cause")}. Expected fix between {var("from")} and {var("to")}. Next update at {var("next update")}. Ways to stay connected: {var("link")}', 'ltr', 'نص الرسالة بالإنجليزية')
    cnt = lambda s: f'<span style="font-size: 12px; color: {t["mut"]};">{s}</span>'
    two = (f'<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;">'
           f'<div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: flex; justify-content: space-between; align-items: center;"><span style="font-weight: 500; color: {t["label"]};">العربية</span>{cnt("١٣٨ حرفًا · رسالتان")}</div>{ar_t}</div>'
           f'<div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: flex; justify-content: space-between; align-items: center;"><span style="font-weight: 500; color: {t["label"]};">English</span>{cnt("١٥٢ حرفًا · رسالة واحدة")}</div>{en_t}</div></div>')

    def chan(icon, name, desc, on, order):
        return (f'<div style="display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px; border: 1px solid {t["border"]};"><span style="display: flex; color: {t["faint"]};">{ic("grip-vertical", 16)}</span>'
                f'<span style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: {t["muted"]}; color: {t["label"]};">{ic(icon, 16)}</span>'
                f'<span style="flex: 1; min-width: 0;"><span style="display: block; font-weight: 500;">{name}</span><span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{desc}</span></span>'
                f'{u.badge(order, "muted")}{u.switch(on, name)}</div>')
    chans = (f'<div style="display: flex; flex-direction: column; gap: 8px;">{chan("smartphone", "تطبيق المشغّل عبر Wi-Fi", "إشعار فوري. يصل والخط منقطع.", True, "الأولوية ١")}{chan("mail", "البريد الإلكتروني", "للعملاء الذين سجّلوا بريدًا.", True, "الأولوية ٢")}'
             f'{chan("message-square", "رسالة نصية عند عودة الخدمة", "الخط المنقطع لا تصله رسالة نصية قبل ذلك.", True, "الأولوية ٣")}{chan("phone", "رسالة نصية لرقم بديل", "إن سجّل العميل رقمًا على شبكة أخرى.", False, "متوقفة")}</div>')
    guard = (f'<div style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 10px; background: {t["warnBg"]}; border: 1px solid {t["warnBd"]};"><span style="display: flex; color: {t["warnTx"]};">{ic("shield-check", 18)}</span>'
             f'<span style="flex: 1;"><span style="display: block; font-weight: 600; color: {t["warnTx"]};">التحقق قبل الإرسال</span><span style="display: block; font-size: 13px; line-height: 20px; color: {t["label"]};">لا تُرسل الرسالة إلا بعد تأكيد العطل من مصدرين. التنبيه الخاطئ يضر الثقة.</span></span>{u.switch(True, "التحقق قبل الإرسال")}</div>')
    ed = (f'<div style="display: flex; flex-direction: column; gap: 16px;">{two}<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 13px; color: {t["mut"]};"><span>المتغيرات:</span>'
          + ''.join(u.badge(v, 'neutral') for v in ('السبب', 'من', 'إلى', 'التحديث القادم', 'رابط البدائل', 'اسم الحي'))
          + f'</div>{u.sep()}<div style="display: flex; flex-direction: column; gap: 8px;"><span style="font-weight: 500; color: {t["label"]};">القنوات بالترتيب</span>{chans}</div>{guard}'
          f'<div style="display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px;">{u.btn("إرسال تجريبي لرقمي", "outline", "send")}{u.btn("حفظ القالب", "default", "save")}</div></div>')
    ecard = u.card(ed, 'الإبلاغ الأول', 'يُرسل من الرقم الرسمي للمشغّل لكل خط متأثر.', u.badge('مفعّل', 'success', dot=True), style='flex: 3 1 480px;')

    pv = (f'<div style="display: flex; flex-direction: column; gap: 14px; align-items: stretch;">{u.tabs(["رسالة نصية", "إشعار التطبيق", "بريد"], 0, full=True)}'
          + phone_sms(t, [('نعلم بوجود عطل في حيّك. السبب: قطع كيبل. الإصلاح المتوقع بين ١٢:٠٠ و١:٠٠ ظهرًا. التحديث القادم ١١:٠٠. بدائل الاتصال: <span dir="ltr" style="color: #175CD3; text-decoration: underline;">op.example/alt</span>', '٩:٠٥ ص', False)], h=520)
          + f'<div style="display: flex; justify-content: center; gap: 6px;">{u.tabs(["العربية", "English"], 0)}</div></div>')
    pcard = u.card(pv, 'المعاينة', 'كما تظهر للعميل في عطل حي الياسمين', pad=16, style='flex: 1 1 300px;')

    def stat(label, value, s, extra=''):
        return (f'<div style="flex: 1 1 200px; display: flex; flex-direction: column; gap: 2px; padding: 14px 20px; min-width: 0;"><span style="font-size: 13px; font-weight: 500; color: {t["mut"]};">{label}</span>'
                f'<span style="font-size: 22px; line-height: 30px; font-weight: 700;">{value}</span><span style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; line-height: 18px; color: {t["mut"]};">{s}{extra}</span></div>')
    dv = f'<span aria-hidden="true" style="width: 1px; background: {t["border"]};"></span>'
    strip = (f'<div style="display: flex; flex-wrap: wrap; border-radius: 12px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]};">'
             + dv.join([stat('رسائل أُرسلت', '١٧٬٤٢٠', 'آخر ٣٠ يومًا · ٣٨ عطلًا'), stat('وصلت', '٩٨٫٢٪', '١٧٬١٠٦ رسائل'), stat('خلال ٥ دقائق من الرصد', '٩٦٫٤٪', 'للإبلاغ الأول'),
                        stat('اتصلوا بالدعم بعد الإبلاغ', '٤٪', 'مقابل ٣٣٪ دون إبلاغ', u.badge('مثال توضيحي', 'neutral'))]) + '</div>')
    seg = (f'<span style="display: flex; height: 12px; border-radius: 9999px; overflow: hidden; gap: 2px;"><span style="width: 69%; background: {t["c1"]};"></span><span style="width: 13%; background: {t["c2"]};"></span><span style="width: 18%; background: {t["g300"]};"></span></span>')
    dl = (f'<div style="display: flex; flex-direction: column; gap: 12px;">{seg}{legend(u, [("sq", t["c1"], "التطبيق عبر Wi-Fi · ٣١ خطًا"), ("sq", t["c2"], "البريد · ٦ خطوط"), ("sq", t["g300"], "بانتظار عودة الخدمة · ٨ خطوط")])}</div>')
    dcard = u.card(dl, 'وصول الإبلاغ الأول · عطل حي الياسمين', '٣٧ من ٤٥ خطًا وصلهم الإبلاغ والخدمة منقطعة', u.btn('تفاصيل العطل', 'ghost', None, 'sm', 'IncidentLive.dc.html', icon_end='chevron-left'))
    head = u.page_head('message-square-text', 'مركز الرسائل', 'قوالب الإبلاغ بالعربية والإنجليزية، وترتيب القنوات، ونسب الوصول.',
                       u.btn('سجل الإرسال', 'outline', 'scroll-text', href='Compliance.dc.html') + u.btn('قالب جديد', 'default', 'plus'))
    row = f'<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start;">{tcard}{ecard}{pcard}</div>'
    return u.shell('msg', [('ميزان', 'Main.dc.html'), 'مركز الرسائل'], head + strip + row + dcard)


SCREENS = [
    dict(file='LiveMap.dc.html', title='لوحة ٤ · الخريطة الحية', doc='ميزان · الخريطة الحية', fn=livemap, row='c1'),
    dict(file='Messages.dc.html', title='لوحة ٦ · مركز الرسائل', doc='ميزان · مركز الرسائل', fn=messages, row='c1'),
    dict(file='Lines.dc.html', title='لوحة ٥ · الخطوط المتأثرة', doc='ميزان · الخطوط المتأثرة', fn=lines, row='c2'),
]
