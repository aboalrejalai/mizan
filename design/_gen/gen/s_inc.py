# -*- coding: utf-8 -*-
from lib import *
from s_dash import legend, notif_cell


def sub(t, s):
    return f'<span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{s}</span>'


def incidents(t=LIGHT):
    u = UI(t)
    cause = lambda icon, lab, note='': f'<span style="display: inline-flex; align-items: center; gap: 6px;"><span style="display: flex; color: {t["mut"]};">{ic(icon, 16)}</span>{lab}</span>' + (sub(t, note) if note else '')
    more = f'<button type="button" aria-label="إجراءات العطل" style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: 0; border-radius: 8px; background: transparent; color: {t["mut"]};">{ic("ellipsis", 16)}</button>'
    S = dict(hi=u.badge('مرتفعة', 'danger', dot=True), md=u.badge('متوسطة', 'warn', dot=True), lo=u.badge('منخفضة', 'info', dot=True))
    closed = u.badge('مغلق', 'neutral', icon='check')

    def row(iid, title, place, c, sev, start, dur, n, pct, rights, status, href='Incidents.dc.html'):
        return [f'<a class="lk" href="{href}" style="font-weight: 500; color: {t["pri"]};">{ltr(iid)}</a>',
                f'<span style="font-weight: 600;">{title}</span>{sub(t, place)}', c, S[sev], start, dur, f'<b style="font-weight: 600;">{n}</b>',
                f'<span style="display: flex; align-items: center; gap: 8px; min-width: 96px;">{u.progress(pct)}<span style="min-width: 34px;">{ar(str(pct))}٪</span></span>', rights, status, more]
    pend = f'<span style="color: {t["mut"]};">عند العودة</span>'
    done = lambda n: f'<span style="display: inline-flex; align-items: center; gap: 6px; color: {t["successTx"]};">{ic("check", 14)}{n} خطًا</span>'
    rows = [
        row('INC-1207-004', 'قطع كيبل ألياف', 'حي الياسمين، الرياض', cause('hard-hat', 'قطع كيبل', 'طرف ثالث'), 'hi', 'اليوم ٩:٠٠ ص', '٢ س ٥ د', '٤٥', 82, pend, u.badge('قيد الإصلاح', 'warn', dot=True), 'IncidentLive.dc.html'),
        row('INC-1207-003', 'انقطاع تغذية كهربائية', 'حي الصفا، جدة', cause('zap', 'كهرباء'), 'md', 'اليوم ٨:٢٠ ص', '٢ س ٤٥ د', '١٣٢', 96, pend, u.badge('قيد الإصلاح', 'warn', dot=True)),
        row('INC-1207-002', 'صيانة طارئة لمحطة', 'حي الريان، بريدة', cause('wrench', 'صيانة'), 'lo', 'اليوم ٧:٤٥ ص', '٣ س ٢٠ د', '٦٤', 100, pend, u.badge('تحقق من العودة', 'info', dot=True)),
        row('INC-1207-001', 'انقطاع جزئي في الخدمة', 'حي الشاطئ، الدمام', cause('server', 'عطل معدات'), 'lo', 'اليوم ٤:٤٥ ص', '١ س ٢٥ د', '٣٨', 100, done('٣٨'), u.badge('أُدّيت الحقوق', 'success', icon='check')),
        row('INC-1206-006', 'قطع كيبل ألياف', 'حي النرجس، الرياض', cause('hard-hat', 'قطع كيبل', 'طرف ثالث'), 'hi', 'أمس ٣:١٠ م', '٥ س ٤٠ د', '٢١٢', 97, done('٢١٢'), closed),
        row('INC-1206-005', 'عاصفة رملية', 'الخرج', cause('activity', 'طقس'), 'md', 'أمس ١:٣٠ م', '٢ س ١٠ د', '١١٧', 94, done('١١٧'), closed),
        row('INC-1206-004', 'تحديث برمجي لم يكتمل', 'حي المنسك، أبها', cause('refresh-cw', 'عطل برمجي'), 'lo', 'أمس ٢:٠٠ ص', '٢٢ د', '٥٨', 100, f'<span style="color: {t["mut"]};">دون الحد الأدنى</span>', u.badge('مغلق · بلا استحقاق', 'muted')),
        row('INC-1205-003', 'انقطاع تغذية كهربائية', 'حي العزيزية، المدينة المنورة', cause('zap', 'كهرباء'), 'md', '٥ ديسمبر ٦:٤٠ م', '٣ س ٥ د', '٩٦', 98, done('٩٦'), closed),
        row('INC-1205-002', 'قطع كيبل ألياف', 'حي المروج، تبوك', cause('hard-hat', 'قطع كيبل', 'طرف ثالث'), 'hi', '٥ ديسمبر ٩:١٥ ص', '٦ س ٣٠ د', '١٧٥', 95, done('١٧٥'), closed),
        row('INC-1204-004', 'عطل في وحدة راديو', 'حي النقرة، حائل', cause('server', 'عطل معدات'), 'lo', '٤ ديسمبر ٥:٢٠ م', '١ س ٤٨ د', '٤٤', 100, done('٤٤'), closed),
    ]
    tb = u.table(['رقم العطل', 'العطل', 'السبب', 'الخطورة', 'بدأ', 'المدة', 'الخطوط', 'الإبلاغ', 'الحقوق', 'الحالة', ('', 'end')], rows,
                 foot=u.pager('عرض ١–١٠ من ٣٨ عطلًا في آخر ٣٠ يومًا'))
    tabs = u.tabs(['الكل <span style="opacity: 0.7;">٣٨</span>', 'نشطة <span style="opacity: 0.7;">٣</span>', 'عادت الخدمة <span style="opacity: 0.7;">١</span>', 'مغلقة <span style="opacity: 0.7;">٣٤</span>'], 0)
    bar = (f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">{tabs}<span style="flex: 1;"></span>{u.inp("ابحث برقم العطل أو الحي", width="240px", icon="search", idx="q")}'
           f'{u.select("كل الخطورات", 140, "gauge")}{u.select("كل الأسباب", 140, "funnel")}{u.select("كل المدن", 130, "map-pin")}</div>')
    chips = (f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 13px; color: {t["mut"]};"><span>السبب الأكثر تكرارًا:</span>'
             f'{u.badge("قطع كيبل · ١٤", "neutral", icon="hard-hat")}{u.badge("كهرباء · ٩", "neutral", icon="zap")}{u.badge("عطل معدات · ٧", "neutral", icon="server")}{u.badge("صيانة · ٥", "neutral", icon="wrench")}{u.badge("طقس · ٣", "neutral", icon="activity")}</div>')
    head = u.page_head('triangle-alert', 'الأعطال', 'كل عطل يفتح حالة لكل خط متأثر: إبلاغ، ثم استحقاق، ثم شهادة.',
                       u.btn('تصدير CSV', 'outline', 'download') + u.btn('إطلاق عطل تجريبي', 'default', 'zap'))
    content = head + bar + chips + u.card(tb, flush=True, pad=0, style='padding-bottom: 12px;')
    return u.shell('inc', [('ميزان', 'Main.dc.html'), 'الأعطال'], content)


# ---------------------------------------------------------------- incident detail (hero)
def timeline(u, steps):
    t = u.t
    out = ''
    for i, (state, time, title, desc, extra) in enumerate(steps):
        last = i == len(steps) - 1
        if state == 'done':
            node = f'<span style="display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 9999px; background: {t["pri"]}; color: {t["priFg"]};">{ic("check", 14, sw=3)}</span>'
        elif state == 'now':
            node = (f'<span style="display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; box-sizing: border-box; border-radius: 9999px; border: 2px solid {t["warn"]}; background: {t["warnBg"]};">'
                    f'<span style="width: 8px; height: 8px; border-radius: 9999px; background: {t["warn"]};"></span></span>')
        else:
            node = f'<span style="display: block; width: 24px; height: 24px; box-sizing: border-box; border-radius: 9999px; border: 2px dashed {t["g300"]}; background: {t["card"]};"></span>'
        line = '' if last else f'<span aria-hidden="true" style="flex: 1; width: 2px; min-height: 12px; background: {t["pri"] if state == "done" and steps[i + 1][0] == "done" else t["border"]};"></span>'
        tc = t['fg'] if state != 'todo' else t['mut']
        out += (f'<li style="list-style: none; display: flex; gap: 12px;"><span style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 2px;">{node}{line}</span>'
                f'<div style="flex: 1; min-width: 0; padding-bottom: {0 if last else 16}px;"><div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px;">'
                f'<span style="font-weight: 600; color: {tc};">{title}</span><span style="font-size: 13px; color: {t["mut"]}; white-space: nowrap; font-variant-numeric: tabular-nums;">{time}</span></div>'
                f'<p style="margin: 2px 0 0; font-size: 13px; line-height: 20px; color: {t["mut"]};">{desc}</p>{extra}</div></li>')
    return f'<ol style="margin: 0; padding: 0; display: flex; flex-direction: column;">{out}</ol>'


def balance(u, live):
    """«الميزان»: line-hours lost against line-hours returned, drawn as a level beam with two trays."""
    t = u.t
    if live:
        lost, lost_sub = '٩٣ س ٤٥ د', '٤٥ خطًا × ٢ س ٥ د حتى الآن'
        back = '٩٣ س ٤٥ د'
        seg = [(37.8, t['info'], f'<b style="font-weight: 600; color: {t["fg"]};">٣٥ س ٢٥ د</b> مجمّدة الآن · ١٧ باقة مسبقة الدفع', False),
               (62.2, t['c1'], f'<b style="font-weight: 600; color: {t["fg"]};">٥٨ س ٢٠ د</b> تُقيَّد عند العودة · ٢٨ خطًا مفوترًا', True)]
        state = u.badge('متوازن لحظيًا', 'pri', icon='check')
        note = 'كل دقيقة انقطاع تُحجز للعميل لحظة وقوعها.'
        lt, rt = 'ما انقطع حتى الآن', 'ما حُفظ للعملاء'
    else:
        lost, lost_sub = '١٨٠ ساعة', '٤٥ خطًا × ٤ ساعات'
        back = '١٨٠ ساعة'
        seg = [(62.2, t['c1'], f'<b style="font-weight: 600; color: {t["fg"]};">١١٢ ساعة</b> لم تُحتسب · ٢٨ خطًا مفوترًا', False),
               (37.8, t['c2'], f'<b style="font-weight: 600; color: {t["fg"]};">٦٨ ساعة</b> تمديد صلاحية · ١٧ باقة مسبقة الدفع', False)]
        state = u.badge('متوازن · الفرق صفر', 'success', icon='check')
        note = 'أُعيدت كل ساعة انقطاع دون أن يطلبها أحد.'
        lt, rt = 'ما انقطع عن العملاء', 'ما أعاده ميزان'
    bar = ''.join(f'<span style="display: block; width: {w}%; height: 100%; background: {c if not hatch else "repeating-linear-gradient(135deg, " + c + " 0 4px, " + t["sa200"] + " 4px 8px)"};"></span>' for w, c, _, hatch in seg)
    keys = ''.join(f'<span style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 20px; color: {t["mut"]};"><span aria-hidden="true" style="width: 8px; height: 8px; margin-top: 6px; border-radius: 2px; flex-shrink: 0; background: {c if not hatch else "repeating-linear-gradient(135deg, " + c + " 0 2px, " + t["sa200"] + " 2px 4px)"};"></span><span>{lab}</span></span>' for _, c, lab, hatch in seg)

    def tray(label, value, barhtml, body):
        return (f'<div style="display: flex; flex-direction: column; align-items: stretch;"><span aria-hidden="true" style="align-self: center; width: 2px; height: 22px; background: {t["g300"]};"></span>'
                f'<div style="flex: 1; display: flex; flex-direction: column; gap: 8px; padding: 14px 16px 16px; border-radius: 4px 4px 16px 16px; border: 1px solid {t["border"]}; border-top: 3px solid {t["label"]}; background: {t["g50"]};">'
                f'<span style="font-size: 13px; font-weight: 500; color: {t["mut"]};">{label}</span><span style="font-size: 28px; line-height: 36px; font-weight: 700; letter-spacing: -0.01em; font-variant-numeric: tabular-nums;">{value}</span>'
                f'<span style="display: flex; height: 10px; border-radius: 9999px; overflow: hidden; background: {t["muted"]};">{barhtml}</span>{body}</div></div>')
    left = tray(lt, lost, f'<span style="display: block; width: 100%; height: 100%; background: {t["danger"]};"></span>',
                f'<span style="font-size: 13px; line-height: 20px; color: {t["mut"]};">{lost_sub}</span>')
    right = tray(rt, back, bar, f'<div style="display: flex; flex-direction: column; gap: 2px;">{keys}</div>')
    pivot = (f'<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding-top: 0;">'
             f'<span aria-hidden="true" style="width: 14px; height: 14px; box-sizing: border-box; border-radius: 9999px; border: 3px solid {t["label"]}; background: {t["card"]}; margin-top: -6px; z-index: 1;"></span>'
             f'<span aria-hidden="true" style="width: 3px; height: 54px; background: {t["label"]}; margin-top: -8px;"></span>'
             f'<span aria-hidden="true" style="width: 0; height: 0; border-left: 16px solid transparent; border-right: 16px solid transparent; border-bottom: 22px solid {t["label"]}; margin-top: -8px;"></span>'
             f'{state}<span style="font-size: 12px; line-height: 18px; color: {t["mut"]}; text-align: center; max-width: 150px;">{note}</span></div>')
    return (f'<div style="position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 170px minmax(0, 1fr); gap: 0 16px; align-items: stretch; padding-top: 4px;">'
            f'<span aria-hidden="true" style="position: absolute; top: 4px; left: calc((100% - 202px) / 4); right: calc((100% - 202px) / 4); height: 3px; border-radius: 9999px; background: {t["label"]};"></span>'
            f'{left}{pivot}{right}</div>')


def detail(live, t=LIGHT):
    u = UI(t)
    view = 'detail-live' if live else 'detail-restored'
    tone = 'danger' if live else 'muted'
    pins = ''.join(u.dot(view, k) for k in PTS[view]['pts'] if k[0] in 'kf')
    if live:
        pins += u.pin(view, 't1', 'YSM-014', 'radio-tower', 'danger', '١٧ خطًا') + u.pin(view, 't2', 'YSM-017', 'radio-tower', 'danger', '١٦ خطًا') + u.pin(view, 't3', 'YSM-021', 'radio-tower', 'danger', '١٢ خطًا')
        pins += u.pin(view, 'cut', 'قطع الكيبل · ٩:٠٠ ص', 'unplug', 'danger', selected=True)
    else:
        pins += u.pin(view, 't1', 'YSM-014', 'radio-tower', 'success', '١٧ خطًا') + u.pin(view, 't2', 'YSM-017', 'radio-tower', 'success', '١٦ خطًا') + u.pin(view, 't3', 'YSM-021', 'radio-tower', 'success', '١٢ خطًا')
        pins += u.pin(view, 'cut', 'لُحم الكيبل · ١٢:٥٢ م', 'cable', 'pri', selected=True)
    chip = lambda lab, on=True: (f'<span style="display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 9999px; background: {t["card"]}; border: 1px solid {t["border"]}; box-shadow: {t["e1"]}; font-size: 12px; font-weight: 500; color: {t["fg"]};">{u.check(on)}{lab}</span>')
    pins += f'<div style="position: absolute; top: 12px; right: 12px; display: flex; flex-wrap: wrap; gap: 6px;">{chip("الأبراج")}{chip("منطقة التأثر")}{chip("مسار الليف")}{chip("الخطوط", False)}</div>'
    pins += u.map_ctrl()
    mp = u.mapbox(view, pins, 'خريطة حي الياسمين: مسار الليف على طريق الملك عبدالعزيز، نقطة القطع، الأبراج الثلاثة ومنطقة التأثر', radius=10)
    if live:
        lg = legend(u, [(t['dangerBg'], t['danger'], 'منطقة التأثر · ٣ أبراج'), ('line', t['info'], 'ليف سليم'), ('dash', t['danger'], 'ليف مقطوع'), ('dot', t['pri'], 'برج يعمل')])
    else:
        lg = legend(u, [(t['successBg'], t['pri'], 'المنطقة التي تأثرت · عادت الخدمة'), ('line', t['info'], 'مسار الليف بعد اللحام'), ('dot', t['pri'], 'برج يعمل')])
    mapc = u.card(f'<div style="display: flex; flex-direction: column; gap: 12px;">{mp}{lg}</div>', 'موقع العطل', 'طريق الملك عبدالعزيز، حي الياسمين · مسار الليف المغذّي لثلاثة أبراج',
                  u.btn('افتح في الخريطة الحية', 'outline', 'map', 'sm', 'LiveMap.dc.html'), style='flex: 1.62 1 600px;')

    frz = (f'<span style="display: inline-flex; align-items: center; gap: 6px; margin-top: 6px; padding: 4px 10px; border-radius: 8px; background: {t["infoBg"]}; color: {t["infoTx"]}; font-size: 12px; font-weight: 500;">{ic("snowflake", 14)}صلاحية ١٧ باقة مسبقة الدفع مجمّدة منذ ٩:٠٠ ص</span>')
    if live:
        steps = [('done', '٩:٠٠ ص', 'الرصد', 'نظام مراقبة الشبكة رصد توقف ثلاثة مواقع خلوية.', ''),
                 ('done', '٩:٠٢ ص', 'تحديد الخطوط', '٤٥ خطًا متأثرًا، وفُتحت حالة لكل خط.', ''),
                 ('done', '٩:٠٥ ص', 'الإبلاغ', 'وصل ٣٧ خطًا عبر التطبيق والبريد. ٨ خطوط تُبلَّغ عند العودة.', frz),
                 ('done', '١١:٠٠ ص', 'التحديث', 'أُرسل في موعده: الإصلاح جارٍ والموعد المتوقع لم يتغير.', ''),
                 ('now', '١٢:٠٠–١:٠٠ م', 'عودة الخدمة', 'فريق الألياف في الموقع منذ ٩:٤٠ ص ويلحم الكيبل.', ''),
                 ('todo', 'عند العودة', 'أداء الحقوق', 'عدم احتساب المدة لـ ٢٨ خطًا مفوترًا، وتمديد صلاحية ١٧ باقة.', ''),
                 ('todo', 'عند العودة', 'الشهادات', '٤٥ شهادة انقطاع موثقة برمز QR.', '')]
    else:
        steps = [('done', '٩:٠٠ ص', 'الرصد', 'نظام مراقبة الشبكة رصد توقف ثلاثة مواقع خلوية.', ''),
                 ('done', '٩:٠٢ ص', 'تحديد الخطوط', '٤٥ خطًا متأثرًا، وفُتحت حالة لكل خط.', ''),
                 ('done', '٩:٠٥ ص', 'الإبلاغ', 'وصل ٣٧ خطًا عبر التطبيق والبريد، وجُمّدت صلاحية ١٧ باقة.', ''),
                 ('done', '١١:٠٠ ص', 'التحديث', 'أُرسل في موعده، حتى دون تغيّر في الموعد.', ''),
                 ('done', '١:٠٠ م', 'عودة الخدمة', 'رسالة العودة وصلت ٤٥ خطًا، ومنها ٨ لم يصلها الإبلاغ الأول.', ''),
                 ('done', '١:٠١ م', 'أداء الحقوق', '١١٢ ساعة لم تُحتسب، و٦٨ ساعة تمديد صلاحية.', ''),
                 ('done', '١:٠٢ م', 'الشهادات', 'صدرت ٤٥ شهادة موثقة. تحققت جهة واحدة من شهادة حتى الآن.', '')]
    tl = u.card(timeline(u, steps), 'مسار العطل', '٤ من ٧ خطوات اكتملت' if live else 'اكتملت الخطوات السبع في ٤ ساعات ودقيقتين',
                u.badge('مباشر', 'danger', dot=True) if live else u.badge('مكتمل', 'success', icon='check'), style='flex: 1 1 360px;')

    bal = u.card(balance(u, live), 'الميزان', 'ساعات الانقطاع مقابل ما أُعيد للعملاء، بوحدة «ساعة خط»', u.btn('القاعدة المطبّقة', 'ghost', 'sliders-horizontal', 'sm', 'Rules.dc.html'), icon='scale', style='flex: 1.62 1 600px;')

    def bt(icon, name, n, treat, status):
        return (f'<div style="display: flex; align-items: flex-start; gap: 12px; padding: 12px; border-radius: 10px; border: 1px solid {t["border"]};">'
                f'<span style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 8px; background: {t["muted"]}; color: {t["label"]}; flex-shrink: 0;">{ic(icon, 18)}</span>'
                f'<div style="flex: 1; min-width: 0;"><div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;"><span style="font-weight: 600;">{name}</span><span style="font-size: 18px; font-weight: 700;">{n} <span style="font-size: 12px; font-weight: 500; color: {t["mut"]};">خطًا</span></span></div>'
                f'<p style="margin: 2px 0 8px; font-size: 13px; line-height: 20px; color: {t["mut"]};">{treat}</p>{status}</div></div>')
    if live:
        b1 = bt('receipt', 'مفوتر', '٢٨', 'لا تُحتسب مدة الانقطاع في الفاتورة.', u.badge('يُقيَّد عند العودة', 'neutral', icon='clock'))
        b2 = bt('wallet', 'مسبق الدفع', '١٧', 'يتوقف عدّاد الصلاحية ثم تُمدَّد بمدة الانقطاع.', u.badge('مجمّدة منذ ٩:٠٠ ص', 'info', icon='snowflake'))
    else:
        b1 = bt('receipt', 'مفوتر', '٢٨', 'لم تُحتسب ٤ ساعات لكل خط في فاتورة ديسمبر.', u.badge('قُيّدت ١١٢ ساعة', 'success', icon='check'))
        b2 = bt('wallet', 'مسبق الدفع', '١٧', 'مُدّدت صلاحية كل باقة ٤ ساعات.', u.badge('مُدّدت ٦٨ ساعة', 'success', icon='check'))
    split = (f'<div style="display: flex; flex-direction: column; gap: 12px;"><div><span style="display: flex; height: 8px; border-radius: 9999px; overflow: hidden; gap: 2px;"><span style="width: 62.2%; background: {t["c1"]};"></span><span style="width: 37.8%; background: {t["c2"]};"></span></span>'
             f'<div style="display: flex; justify-content: space-between; margin-top: 6px; font-size: 12px; color: {t["mut"]};"><span>مفوتر ٦٢٪</span><span>مسبق الدفع ٣٨٪</span></div></div>{b1}{b2}'
             f'<a class="lk" href="Lines.dc.html" style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: {t["mut"]};"><span style="display: flex; color: {t["danger"]};">{ic("repeat", 14)}</span><span>٣ خطوط منها سبق أن انقطعت خلال ٣٠ يومًا</span><span style="margin-inline-start: auto; display: flex; color: {t["pri"]};">{ic("chevron-left", 14)}</span></a></div>')
    bill = u.card(split, 'الخطوط حسب نوع الفوترة', '٤٥ خطًا متأثرًا', u.btn('كل الخطوط', 'ghost', None, 'sm', 'Lines.dc.html', icon_end='chevron-left'), style='flex: 1 1 360px;')

    ch = lambda *xs: '<span style="display: inline-flex; gap: 6px;">' + ''.join(u.badge(l, 'neutral', icon=i) for i, l in xs) + '</span>'
    prev = u.btn('معاينة', 'ghost', 'eye', 'sm', 'Messages.dc.html')
    q = lambda s: f'<span style="font-weight: 600;">{s[0]}</span>{sub(t, s[1])}'
    mrows = [
        [q(('الإبلاغ الأول', '«نعلم بوجود عطل في حيّك. السبب: قطع كيبل. الإصلاح المتوقع بين ١٢:٠٠ و١:٠٠ ظهرًا…»')), '٩:٠٥ ص', ch(('smartphone', 'التطبيق'), ('mail', 'البريد')), '٤٥',
         '٣٧' + sub(t, '٣١ تطبيق · ٦ بريد'), u.badge('وصلت ٨٢٪', 'success', icon='check'), prev],
        [q(('التحديث', '«الإصلاح جارٍ والموعد المتوقع لم يتغير. التحديث القادم عند عودة الخدمة.»')), '١١:٠٠ ص', ch(('smartphone', 'التطبيق'), ('mail', 'البريد')), '٤٥',
         '٣٧' + sub(t, '٣١ تطبيق · ٦ بريد'), u.badge('في موعدها', 'success', icon='check'), prev],
    ]
    if live:
        mrows.append([q(('رسالة العودة', '«عادت الخدمة. لم نحتسب عليك مدة الانقطاع، ومددنا صلاحية باقتك. شهادة الانقطاع: [رابط]»')), 'عند العودة', ch(('message-square', 'SMS'), ('smartphone', 'التطبيق')), '٤٥',
                      f'<span style="color: {t["mut"]};">—</span>', u.badge('مجدولة', 'neutral', icon='clock'), prev])
    else:
        mrows.append([q(('رسالة العودة', '«عادت الخدمة. لم نحتسب عليك ٤ ساعات، ومددنا صلاحية باقتك. شهادة الانقطاع: [رابط]»')), '١:٠٠ م', ch(('message-square', 'SMS'), ('smartphone', 'التطبيق')), '٤٥',
                      '٤٥' + sub(t, '٤٥ SMS · ٣٣ تطبيق'), u.badge('وصلت ١٠٠٪', 'success', icon='check'), prev])
    msgs = u.card(u.table(['الرسالة', 'الوقت', 'القناة', 'المستلمون', 'وصلت', 'الحالة', ('', 'end')], mrows, wrap=(0,)), 'الرسائل المرسلة',
                  'من الرقم الرسمي للمشغّل. الخط المنقطع لا تصله رسالة نصية، فيُبلَّغ عبر التطبيق على Wi-Fi أو البريد.', u.btn('مركز الرسائل', 'ghost', None, 'sm', 'Messages.dc.html', icon_end='chevron-left'), flush=True)

    def stat(label, value, subt, icon):
        return (f'<div style="flex: 1 1 200px; display: flex; flex-direction: column; gap: 2px; padding: 14px 20px; min-width: 0;"><span style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; color: {t["mut"]};">{ic(icon, 14)}{label}</span>'
                f'<span style="font-size: 22px; line-height: 30px; font-weight: 700; font-variant-numeric: tabular-nums;">{value}</span><span style="font-size: 12px; line-height: 18px; color: {t["mut"]};">{subt}</span></div>')
    dv = f'<span aria-hidden="true" style="width: 1px; background: {t["border"]};"></span>'
    if live:
        st = dv.join([stat('الخطوط المتأثرة', '٤٥', '٢٨ مفوتر · ١٧ مسبق الدفع', 'smartphone'), stat('مدة الانقطاع', '٢ س ٥ د', 'منذ ٩:٠٠ ص · العدّاد يعمل', 'timer'),
                      stat('وصلهم الإبلاغ', '٣٧ من ٤٥', '٨٢٪ · ٨ خطوط عند العودة', 'bell-ring'), stat('العودة المتوقعة', '١٢:٠٠–١:٠٠ م', 'التحديث القادم عند العودة', 'clock')])
    else:
        st = dv.join([stat('الخطوط المتأثرة', '٤٥', '٢٨ مفوتر · ١٧ مسبق الدفع', 'smartphone'), stat('مدة الانقطاع', '٤ ساعات', '٩:٠٠ ص – ١:٠٠ م', 'timer'),
                      stat('وصلهم الإبلاغ', '٤٥ من ٤٥', '١٠٠٪ بعد رسالة العودة', 'bell-ring'), stat('الحقوق والشهادات', '٤٥ + ٤٥', 'أُدّيت تلقائيًا خلال دقيقتين', 'scale')])
    strip = f'<div style="display: flex; flex-wrap: wrap; border-radius: 12px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]};">{st}</div>'

    badges = (u.badge('قيد الإصلاح', 'warn', dot=True) if live else u.badge('عادت الخدمة', 'success', icon='check')) + u.badge('خطورة مرتفعة', 'danger', dot=True) + u.badge('قطع كيبل · طرف ثالث', 'neutral', icon='hard-hat')
    meta = f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px;">{badges}</div>'
    acts = (u.btn('أرسل تحديثًا الآن', 'outline', 'send') if live else u.btn('تقرير العطل', 'outline', 'file-down', href='Compliance.dc.html')) + u.btn('وضع العرض', 'default', 'presentation', href='Stage.dc.html' if live else 'StageDone.dc.html') + u.btn('', 'outline', 'ellipsis', aria='إجراءات أخرى')
    head = u.page_head('unplug', 'قطع كيبل ألياف · حي الياسمين', f'{ltr("INC-2026-1207-004")} · الرياض · مقاول حفر قطع كيبل التغذية على طريق الملك عبدالعزيز', acts, meta)
    row = lambda a, b: f'<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch;">{a}{b}</div>'
    content = head + strip + row(mapc, tl) + row(bal, bill) + msgs
    return u.shell('inc', [('ميزان', 'Main.dc.html'), ('الأعطال', 'Incidents.dc.html'), ltr('INC-1207-004')], content)


SCREENS = [
    dict(file='Incidents.dc.html', title='لوحة ٢ · الأعطال', doc='ميزان · الأعطال', fn=incidents, row='c1'),
    dict(file='IncidentLive.dc.html', title='لوحة ٣ · تفاصيل العطل (أثناء العطل)', doc='ميزان · تفاصيل العطل أثناء الانقطاع', fn=lambda: detail(True), row='c1'),
    dict(file='IncidentRestored.dc.html', title='لوحة ٣ب · تفاصيل العطل (بعد العودة)', doc='ميزان · تفاصيل العطل بعد عودة الخدمة', fn=lambda: detail(False), row='c2'),
]
