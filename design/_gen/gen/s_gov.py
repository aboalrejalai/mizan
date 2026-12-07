# -*- coding: utf-8 -*-
from lib import *
from s_dash import legend
from s_inc import sub

QR = json.load(open(os.path.join(BASE, 'qr.json')))


def qr_svg(key='cert', size=132, fg='#0D121C', bg='#FFFFFF'):
    rows = QR[key]
    n = len(rows)
    d = ''
    for y, r in enumerate(rows):
        x = 0
        while x < n:
            if r[x] == '1':
                x2 = x
                while x2 < n and r[x2] == '1':
                    x2 += 1
                d += f'M{x},{y}h{x2 - x}v1h-{x2 - x}z'
                x = x2
            else:
                x += 1
    return (f'<svg width="{size}" height="{size}" viewBox="-2 -2 {n + 4} {n + 4}" role="img" aria-label="رمز QR للتحقق من الشهادة" shape-rendering="crispEdges" style="display: block; border-radius: 8px; background: {bg};">'
            f'<rect x="-2" y="-2" width="{n + 4}" height="{n + 4}" fill="{bg}"></rect><path d="{d}" fill="{fg}"></path></svg>')


def toggle(u, items, active=0):
    t = u.t
    out = ''
    for i, it in enumerate(items):
        on = i == active
        out += (f'<button type="button" aria-pressed="{"true" if on else "false"}" style="height: 36px; padding: 0 14px; border: 0; border-inline-start: {"0" if i == 0 else "1px solid " + t["border"]}; '
                f'background: {t["priTint"] if on else t["card"]}; color: {t["priTx"] if on else t["fg"]}; font-size: 14px; font-weight: {600 if on else 400}; white-space: nowrap;">{it}</button>')
    return f'<div style="display: flex;"><div role="group" style="display: inline-flex; border-radius: 10px; border: 1px solid {t["border"]}; overflow: hidden; box-shadow: {t["e1"]};">{out}</div></div>'


# ---------------------------------------------------------------- rules
def rules(t=LIGHT):
    u = UI(t)
    slider = (f'<div style="display: flex; align-items: center; gap: 16px;"><div style="position: relative; flex: 1; height: 20px;"><span style="position: absolute; left: 0; right: 0; top: 7px; height: 6px; border-radius: 9999px; background: {t["muted"]};"></span>'
              f'<span style="position: absolute; right: 0; width: 25%; top: 7px; height: 6px; border-radius: 9999px; background: {t["pri"]};"></span>'
              f'<span role="slider" aria-label="الحد الأدنى لمدة الانقطاع" aria-valuemin="0" aria-valuemax="120" aria-valuenow="30" tabindex="0" style="position: absolute; right: calc(25% - 10px); top: 0; width: 20px; height: 20px; box-sizing: border-box; border-radius: 9999px; border: 2px solid {t["pri"]}; background: {t["card"]}; box-shadow: {t["e2"]};"></span></div>'
              f'<span style="display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 36px; min-width: 104px; box-sizing: border-box; padding: 0 12px; border-radius: 10px; border: 1px solid {t["border"]}; background: {t["card"]}; font-weight: 600;">٣٠ <span style="font-weight: 400; color: {t["mut"]};">دقيقة</span></span></div>'
              f'<div style="display: flex; justify-content: space-between; font-size: 12px; color: {t["mut"]}; padding-inline-end: 120px;"><span>بلا حد</span><span>٣٠</span><span>٦٠</span><span>٩٠</span><span>١٢٠ دقيقة</span></div>')
    swrow = lambda lab, desc, on=True: (f'<div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;"><div><span style="display: block; font-weight: 500; color: {t["label"]};">{lab}</span>'
                                       f'<span style="display: block; font-size: 13px; line-height: 20px; color: {t["mut"]};">{desc}</span></div>{u.switch(on, lab)}</div>')
    c1 = u.card(f'<div style="display: flex; flex-direction: column; gap: 20px;">{u.field("الحد الأدنى لمدة الانقطاع", slider, "الانقطاع الأقصر يُبلَّغ عنه ولا يُقيَّد له استحقاق.")}'
                f'{u.field("طريقة احتساب المدة", toggle(u, ["بالدقيقة", "بالساعة، تقريب للأعلى", "باليوم"], 0))}{u.sep()}'
                f'{swrow("عدّاد التكرار", "إذا تكرر الانقطاع على الخط خلال ٣٠ يومًا تُجمع المدد ولو كانت كلٌّ منها دون الحد الأدنى.")}</div>',
                'متى يستحق الخط', 'شرط المدة وطريقة حسابها', icon='timer')

    def cause(icon, name, n, on=True, note=''):
        nb = u.badge(note, 'warn') if note else ''
        return (f'<label style="display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px; border: 1px solid {t["border"]}; background: {t["card"] if on else t["g50"]};">{u.check(on)}'
                f'<span style="display: flex; color: {t["mut"]};">{ic(icon, 16)}</span><span style="flex: 1; font-weight: 500; color: {t["fg"] if on else t["mut"]};">{name}</span>{nb}'
                f'<span style="font-size: 13px; color: {t["mut"]}; min-width: 76px; text-align: end;">{n}</span></label>')
    c2 = u.card(f'<div style="display: flex; flex-direction: column; gap: 8px;">{cause("hard-hat", "قطع كيبل من طرف ثالث", "١٤ عطلًا", True, "تستثنيه العقود عادةً")}{cause("activity", "الطقس والعواصف", "٣ أعطال", True, "تستثنيه العقود عادةً")}'
                f'{cause("zap", "انقطاع الكهرباء العامة", "٩ أعطال")}{cause("server", "عطل معدات أو برمجيات", "٧ أعطال")}{cause("wrench", "صيانة طارئة", "٤ أعطال")}'
                f'{cause("calendar-clock", "صيانة مجدولة أُبلغ عنها قبل ٢٤ ساعة", "عطل واحد", False)}</div>',
                'الأسباب المشمولة', 'شمول السبب قرارك. ميزان ينفّذ ما تقرره ويوثّقه.', icon='list-checks')

    def treat(icon, name, sel, extra):
        return (f'<div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 12px; border: 1px solid {t["border"]}; background: {t["g50"]};">'
                f'<div style="display: flex; align-items: center; gap: 8px; font-weight: 600;"><span style="display: flex; color: {t["pri"]};">{ic(icon, 18)}</span>{name}</div>{u.field("المعالجة", u.select(sel, "100%"))}{extra}</div>')
    c3 = u.card(f'<div style="display: flex; flex-wrap: wrap; gap: 16px;">'
                + treat('receipt', 'الخطوط المفوترة', 'عدم احتساب مدة الانقطاع', swrow('سطر في الفاتورة', '«فترة انقطاع غير محتسبة» مع المدة.'))
                + treat('wallet', 'خطوط مسبق الدفع', 'تجميد الصلاحية ثم تمديدها', u.field('مقدار التمديد', toggle(u, ['بمدة الانقطاع', 'لأقرب يوم كامل'], 0)))
                + '</div>', 'المعالجة حسب نوع الخط', 'ما يُقيَّد تلقائيًا عند عودة الخدمة', icon='scale')
    c4 = u.card(f'<div style="display: flex; flex-direction: column; gap: 16px;">{swrow("شهادة انقطاع لكل خط مستحق", "تصدر تلقائيًا مع رسالة العودة، برمز QR وصفحة تحقق.")}{swrow("شهادة عند الطلب للانقطاع دون الحد الأدنى", "العميل يطلبها من التطبيق. لا يترتب عليها استحقاق.", False)}</div>',
                'الشهادة', icon='file-badge')

    # what-if
    def wrow(lab, cur, new, delta, good=True):
        dc = t['successTx'] if good else t['dangerTx']
        return (f'<tr><th scope="row" style="padding: 10px 0; text-align: start; font-weight: 400; color: {t["mut"]}; border-bottom: 1px solid {t["border"]};">{lab}</th>'
                f'<td style="padding: 10px 8px; text-align: end; border-bottom: 1px solid {t["border"]};">{cur}</td>'
                f'<td style="padding: 10px 0; text-align: end; font-weight: 600; border-bottom: 1px solid {t["border"]};">{new} <span style="font-size: 12px; font-weight: 500; color: {dc};">{delta}</span></td></tr>')
    wt = (f'<table style="width: 100%; border-collapse: collapse; font-size: 14px; font-variant-numeric: tabular-nums;"><thead><tr><th scope="col" style="padding: 0 0 8px; border-bottom: 1px solid {t["border"]};"></th>'
          f'<th scope="col" style="padding: 0 8px 8px; text-align: end; font-size: 12px; font-weight: 500; color: {t["mut"]}; border-bottom: 1px solid {t["border"]};">السارية</th>'
          f'<th scope="col" style="padding: 0 0 8px; text-align: end; font-size: 12px; font-weight: 500; color: {t["mut"]}; border-bottom: 1px solid {t["border"]};">المسودة</th></tr></thead><tbody>'
          + wrow('خطوط مستحقة', '٥٬٢٠٧', '٥٬٣٣١', '+١٢٤') + wrow('ساعات تُعاد', '١٩٬٨٧٠', '١٩٬٩٠٨', '+٣٨') + wrow('أعطال مشمولة', '٣٢ من ٣٥', '٣٥ من ٣٥', '+٣')
          + wrow('إيراد غير محتسب', '٤٬١٤٠ ر.س', '٤٬١٤٨ ر.س', '+٨ ر.س', False) + '</tbody></table>')

    def ex(name, lines, pct):
        return (f'<div style="display: flex; flex-direction: column; gap: 6px;"><div style="display: flex; justify-content: space-between; font-size: 13px;"><span>{name}</span><span style="font-weight: 600; color: {t["dangerTx"]};">−{lines} خطًا</span></div>'
                f'<span style="display: block; height: 8px; border-radius: 9999px; background: {t["muted"]}; overflow: hidden;"><span style="display: block; width: {pct}%; height: 100%; border-radius: 9999px; background: {t["danger"]};"></span></span></div>')
    wi = (f'<div style="display: flex; flex-direction: column; gap: 16px;"><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 10px; background: {t["priSub"]}; border: 1px solid {t["sa200"]}; font-size: 13px;">'
          f'<span style="display: flex; color: {t["pri"]};">{ic("pencil", 14)}</span><span>تغيير في المسودة: الحد الأدنى</span><b style="font-weight: 600;">٣٠ ← ١٥ دقيقة</b></div>{wt}'
          f'<div style="display: flex; flex-direction: column; gap: 12px;"><span style="font-size: 13px; font-weight: 600; color: {t["label"]};">لو استثنيت سببًا تستثنيه العقود</span>{ex("قطع كيبل من طرف ثالث", "٢٬٣١٠", 44)}{ex("الطقس والعواصف", "٤٣٠", 8)}</div>'
          f'<div style="padding: 12px; border-radius: 10px; background: {t["g50"]}; border: 1px solid {t["border"]}; font-size: 13px; line-height: 20px; color: {t["label"]};">عطل حي الياسمين اليوم سببه مقاول. لو استُثني قطع الطرف الثالث لما وصل شيء إلى <b style="font-weight: 600;">٤٥ خطًا</b>.</div>'
          f'<div style="display: flex; flex-direction: column; gap: 8px;">{u.btn("اعتماد القاعدة", "default", "check", full=True)}{u.btn("تراجع عن التغيير", "ghost", "undo-2", full=True)}'
          f'<span style="font-size: 12px; line-height: 18px; color: {t["mut"]}; text-align: center;">الاعتماد يحتاج موافقة ثانية من الامتثال، ويُسجَّل في السجل.</span></div></div>')
    wcard = u.card(wi, 'ماذا لو؟', 'أثر المسودة على أعطال آخر ٣٠ يومًا', u.badge('مثال توضيحي', 'neutral'), icon='chart-column')
    def ver(v, d, what, who, cur=False):
        return (f'<li style="list-style: none; display: flex; gap: 12px; padding: 12px 0; border-top: 1px solid {t["border"]};"><span style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: {t["priTint"] if cur else t["muted"]}; color: {t["pri"] if cur else t["label"]}; font-weight: 700; flex-shrink: 0;">{v}</span>'
                f'<span style="flex: 1; min-width: 0;"><span style="display: flex; align-items: center; justify-content: space-between; gap: 8px;"><span style="font-weight: 600;">{what}</span>{u.badge("سارية", "success", dot=True) if cur else ""}</span>'
                f'<span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{d} · {who}</span></span></li>')
    vcard = u.card(f'<ul style="margin: -12px 0 0; padding: 0;">{ver("٣", "١ ديسمبر ٢٠٢٦", "شمول قطع كيبل الطرف الثالث", "سارة القحطاني، واعتمدتها نوف الشمري", True)}{ver("٢", "١ نوفمبر ٢٠٢٦", "الحد الأدنى من ٦٠ إلى ٣٠ دقيقة", "سارة القحطاني، واعتمدتها نوف الشمري")}{ver("١", "١ أكتوبر ٢٠٢٦", "القاعدة الأولى مع بدء التجربة", "فيصل العنزي")}</ul>',
                   'سجل الإصدارات', 'كل تغيير باسم صاحبه ومن اعتمده', icon='clock')
    basis = u.alert('الأساس النظامي', 'البند ١٤-١: لا تُحتسب رسوم خلال فترة العطل. البند ٢٩-٢: تسوية المقابل المالي عند الانقطاع. التنظيمات لا تحدد معادلة ولا حدًّا أدنى للمدة، فالقاعدة قرار المشغّل.', 'info', 'landmark')
    head = u.page_head('sliders-horizontal', 'قواعد الاستحقاق', 'أنت تختار القاعدة، وميزان يطبّقها على كل خط ويوثّق ذلك.',
                       u.badge('الإصدار ٣ · سارٍ منذ ١ ديسمبر', 'success', dot=True) + u.btn('سجل الإصدارات', 'outline', 'clock'))
    left = f'<div style="flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px;">{c1}{c2}{c3}{c4}</div>'
    return u.shell('rules', [('ميزان', 'Main.dc.html'), 'قواعد الاستحقاق'], head + basis + f'<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start;">{left}<div style="flex: 1 1 340px; min-width: 0; display: flex; flex-direction: column; gap: 16px;">{wcard}{vcard}</div></div>')


# ---------------------------------------------------------------- certificates
def cert_doc(t, w='100%'):
    """The printed certificate. Always light: it is a document."""
    L = LIGHT
    row = lambda k, v: (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid #F3F4F6; font-size: 13px; line-height: 20px;"><span style="color: #4D5761;">{k}</span><span style="font-weight: 600; color: #0D121C; text-align: end;">{v}</span></div>')
    return (f'<article aria-label="شهادة انقطاع خدمة" style="width: {w}; box-sizing: border-box; padding: 20px 20px 16px; border-radius: 12px; background: #FFFFFF; border: 1px solid #E5E7EB; box-shadow: {L["e3"]}; color: #0D121C; display: flex; flex-direction: column; gap: 12px;">'
            f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 12px; border-bottom: 2px solid #1B8354;"><div style="display: flex; align-items: center; gap: 10px;">'
            f'<span style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 10px; background: #1B8354; color: #FFFFFF;">{ic("radio-tower", 18)}</span>'
            f'<div><span style="display: block; font-size: 14px; font-weight: 700;">مشغّل تجريبي</span><span style="display: block; font-size: 11px; color: #4D5761;">شركة اتصالات · بيانات محاكاة</span></div></div>'
            f'<span style="display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px; border-radius: 9999px; background: #ECFDF3; border: 1px solid #ABEFC6; color: #067647; font-size: 12px; font-weight: 500;">{ic("badge-check", 12)}موثّقة</span></div>'
            f'<div><h3 style="margin: 0; font-size: 20px; line-height: 28px; font-weight: 700;">شهادة انقطاع خدمة</h3><p style="margin: 2px 0 0; font-size: 12px; line-height: 18px; color: #4D5761;">نشهد بأن الخط المبيّن أدناه كان بلا خدمة في المدة المذكورة.</p></div>'
            f'<div>{row("رقم الشهادة", ltr("MZC-2026-004171"))}{row("رقم الحالة", ltr("INC-2026-1207-004"))}{row("الخط", ltr("055 ••• 4471"))}{row("نوع الخدمة", "جوال · صوت وبيانات")}{row("المنطقة", "حي الياسمين، الرياض")}'
            f'{row("بداية الانقطاع", "الاثنين ٧ ديسمبر ٢٠٢٦ · ٩:٠٠ ص")}{row("نهاية الانقطاع", "الاثنين ٧ ديسمبر ٢٠٢٦ · ١:٠٠ م")}{row("المدة", "٤ ساعات")}</div>'
            f'<div style="display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 10px; background: #F9FAFB; border: 1px solid #E5E7EB;">{qr_svg(size=92)}'
            f'<div style="min-width: 0;"><span style="display: block; font-size: 13px; font-weight: 600;">امسح الرمز للتحقق</span><span style="display: block; font-size: 12px; line-height: 18px; color: #4D5761;">تفتح صفحة على موقع المشغّل تعرض البيانات نفسها.</span>'
            f'<span dir="ltr" style="display: block; margin-top: 4px; font-size: 12px; font-weight: 500; color: #166A45; text-align: right;">verify.operator.example</span></div></div>'
            f'<p style="margin: 0; font-size: 11px; line-height: 17px; color: #4D5761;">تثبت هذه الشهادة انقطاع الخدمة عن الخط، ولا تثبت ما كان يفعله صاحبه. صدرت آليًا في ٧ ديسمبر ٢٠٢٦ · ١:٠٢ م. التوقيع الرقمي: {ltr("9f2c…a41b")}</p></article>')


def certificates(t=LIGHT):
    u = UI(t)
    icb = lambda i, a: f'<button type="button" aria-label="{a}" style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: 0; border-radius: 8px; background: transparent; color: {t["mut"]};">{ic(i, 16)}</button>'
    ok = u.badge('سارية', 'success', dot=True)
    data = [('MZC-004171', '055 ••• 4471', 'INC-1207-004', 'حي الياسمين', '٤ ساعات', 'اليوم ١:٠٢ م', '١', True), ('MZC-004172', '050 ••• 2208', 'INC-1207-004', 'حي الياسمين', '٤ ساعات', 'اليوم ١:٠٢ م', '٠', False),
            ('MZC-004173', '053 ••• 9015', 'INC-1207-004', 'حي الياسمين', '٤ ساعات', 'اليوم ١:٠٢ م', '٠', False), ('MZC-004174', '056 ••• 3340', 'INC-1207-004', 'حي الياسمين', '٤ ساعات', 'اليوم ١:٠٢ م', '٠', False),
            ('MZC-004175', '054 ••• 7726', 'INC-1207-004', 'حي الياسمين', '٤ ساعات', 'اليوم ١:٠٢ م', '٠', False), ('MZC-004126', '057 ••• 6610', 'INC-1207-001', 'حي الشاطئ، الدمام', '١ س ٢٥ د', 'اليوم ٦:١٢ ص', '٢', False),
            ('MZC-004125', '050 ••• 4093', 'INC-1207-001', 'حي الشاطئ، الدمام', '١ س ٢٥ د', 'اليوم ٦:١٢ ص', '٠', False), ('MZC-004088', '055 ••• 1750', 'INC-1206-006', 'حي النرجس، الرياض', '٥ س ٤٠ د', 'أمس ٨:٥٢ م', '٣', False),
            ('MZC-004087', '059 ••• 8324', 'INC-1206-006', 'حي النرجس، الرياض', '٥ س ٤٠ د', 'أمس ٨:٥٢ م', '١', False)]
    rows = []
    for c, ln, inc, place, dur, at, v, sel in data:
        mark = f'<span aria-hidden="true" style="display: inline-block; width: 6px; height: 6px; border-radius: 9999px; background: {t["pri"]}; margin-inline-end: 8px;"></span>' if sel else ''
        rows.append([f'{mark}<span style="font-weight: 600; color: {t["pri"] if sel else t["fg"]};">{ltr(c)}</span>', ltr(ln), f'{ltr(inc)}{sub(t, place)}', dur, at,
                     f'<span style="display: inline-flex; align-items: center; gap: 6px;"><span style="display: flex; color: {t["mut"]};">{ic("scan-qr-code", 14)}</span>{v}</span>', ok, icb('eye', 'معاينة الشهادة')])
    tb = u.table(['رقم الشهادة', 'الخط', 'العطل', 'المدة', 'صدرت', 'تحقق', 'الحالة', ('', 'end')], rows, foot=u.pager('عرض ١–٩ من ٥٬٢٠٧ شهادة'))
    tabs = u.tabs(['الكل', 'اليوم <span style="opacity: 0.7;">٨٣</span>', 'تم التحقق منها'], 1)
    bar = f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 0 16px 12px;">{tabs}<span style="flex: 1;"></span>{u.inp("رقم الشهادة أو آخر ٤ أرقام", width="220px", icon="search", idx="q")}{u.select("كل الأعطال", 130)}</div>'
    lcard = u.card(bar + tb, flush=True, pad=16, gap=0, style='flex: 2 1 600px; padding-bottom: 12px;')
    pv = (f'<div style="display: flex; flex-direction: column; gap: 12px;">{cert_doc(t)}<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">{u.btn("تنزيل PDF", "default", "download", full=True)}{u.btn("نسخ رابط التحقق", "outline", "copy", full=True)}</div>'
          f'<div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: {t["mut"]};"><a class="lk" href="VerifyValid.dc.html" style="display: inline-flex; align-items: center; gap: 6px; color: {t["pri"]}; font-weight: 500;">{ic("external-link", 14)}صفحة التحقق العامة</a><span>تحقق واحد · اليوم ١:٠٤ م</span></div></div>')
    pcard = u.card(pv, 'معاينة الشهادة', 'تصدر لصاحب الخط فقط', pad=16, style=f'flex: 1 1 380px; background: {t["g50"]};')

    def stat(label, value, s, icon):
        return (f'<div style="flex: 1 1 200px; display: flex; flex-direction: column; gap: 2px; padding: 14px 20px; min-width: 0;"><span style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; color: {t["mut"]};">{ic(icon, 14)}{label}</span>'
                f'<span style="font-size: 22px; line-height: 30px; font-weight: 700;">{value}</span><span style="font-size: 12px; line-height: 18px; color: {t["mut"]};">{s}</span></div>')
    dv = f'<span aria-hidden="true" style="width: 1px; background: {t["border"]};"></span>'
    strip = (f'<div style="display: flex; flex-wrap: wrap; border-radius: 12px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]};">'
             + dv.join([stat('شهادات صادرة', '٥٬٢٠٧', 'آخر ٣٠ يومًا', 'file-badge'), stat('صدرت اليوم', '٨٣', '٤٥ الياسمين · ٣٨ الدمام', 'calendar'), stat('عمليات تحقق', '٣١٨', 'مسح لرمز QR', 'scan-qr-code'), stat('محاولات غير صالحة', '٢', 'رمز لا يطابق أي شهادة', 'shield-alert')]) + '</div>')
    head = u.page_head('file-badge', 'الشهادات', 'شهادة انقطاع موثقة لكل خط متأثر. أي جهة تمسح الرمز فتتحقق منها على موقع المشغّل.', u.btn('تصدير القائمة', 'outline', 'download'))
    return u.shell('cert', [('ميزان', 'Main.dc.html'), 'الشهادات'], head + strip + f'<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start;">{lcard}{pcard}</div>')


# ---------------------------------------------------------------- audit & compliance
def compliance(t=LIGHT):
    u = UI(t)

    def item(v, l):
        return (f'<div style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; border: 1px solid {t["border"]}; background: {t["g50"]};"><span style="display: flex; color: {t["success"]};">{ic("circle-check", 18)}</span>'
                f'<span style="flex: 1; font-size: 13px; color: {t["label"]};">{l}</span><span style="font-weight: 700;">{v}</span></div>')
    cl = lambda art, txt, ev: (f'<tr><td style="padding: 10px 0; vertical-align: top; white-space: nowrap; font-weight: 600; border-top: 1px solid {t["border"]};">{art}</td><td style="padding: 10px 12px; vertical-align: top; color: {t["label"]}; border-top: 1px solid {t["border"]};">{txt}</td>'
                               f'<td style="padding: 10px 0; vertical-align: top; text-align: end; white-space: nowrap; border-top: 1px solid {t["border"]};">{ev}</td></tr>')
    rep = (f'<div style="display: flex; flex-direction: column; gap: 16px;"><div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px;">{item("٣٥", "أعطال مغلقة موثقة")}{item("٥٬٥٧٢", "خطوط متأثرة")}{item("١٧٬٤٢٠", "رسائل بأدلة الوصول")}'
           f'{item("٥٬٢٠٧", "استحقاقات مقيّدة")}{item("٥٬٢٠٧", "شهادات صادرة")}{item("١٢٤", "خطوط دون الحد الأدنى، مع السبب")}</div>'
           f'<table style="width: 100%; border-collapse: collapse; font-size: 13px; line-height: 20px;"><caption style="text-align: start; padding-bottom: 8px; font-size: 13px; font-weight: 600; color: {t["label"]};">مطابقة تنظيمات حماية حقوق المستخدمين</caption><tbody>'
           + cl('البند ١٤-١', 'لا تُحتسب رسوم خلال فترة العطل', u.badge('٣٬٢٤٠ قيدًا', 'success', icon='check'))
           + cl('البند ١٤-٣', 'رسالة برقم الحالة ووقت الإصلاح المتوقع', u.badge('١٧٬٤٢٠ رسالة', 'success', icon='check'))
           + cl('البند ٢٩-٢', 'تسوية المقابل المالي عند الانقطاع', u.badge('٥٬٢٠٧ خطوط', 'success', icon='check'))
           + f'</tbody></table><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 4px;">{u.select("١–٧ ديسمبر ٢٠٢٦", 190, "calendar")}{toggle(u, ["PDF", "Excel", "JSON"], 0)}<span style="flex: 1;"></span>'
           f'{u.btn("تنزيل التقرير", "default", "file-down")}</div><span style="font-size: 12px; color: {t["mut"]};">٣ أعطال نشطة تدخل التقرير عند إغلاقها. آخر تصدير: ١ ديسمبر، نوف الشمري.</span></div>')
    rcard = u.card(rep, 'تقرير جاهز للهيئة', 'كل عطل مع خطوطه ورسائله واستحقاقاته، قابل للتقديم كما هو', u.badge('الأدلة مكتملة ١٠٠٪', 'success', icon='check'), icon='file-text', style='flex: 1.5 1 560px;')

    ops = [('مشغّل أ', 2, False), ('مشغّل ب', 6, False), ('مشغّل تجريبي', 9, True), ('مشغّل ج', 14, False), ('مشغّل د', 33, False), ('مشغّل هـ', 231, False)]
    rk = ''
    for i, (n, v, me) in enumerate(ops):
        w = min(100, v / 40 * 100)
        brk = f'<span aria-hidden="true" style="position: absolute; left: 14%; top: -2px; bottom: -2px; width: 6px; background: {t["card"]}; transform: skewX(-20deg);"></span>' if v > 40 else ''
        rk += (f'<li style="list-style: none; display: grid; grid-template-columns: 20px 104px minmax(0, 1fr) 36px; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 8px; background: {t["priSub"] if me else "transparent"};">'
               f'<span style="font-size: 12px; color: {t["mut"]};">{ar(str(i + 1))}</span><span style="font-weight: {600 if me else 400}; color: {t["priTx"] if me else t["fg"]};">{n}</span>'
               f'<span style="position: relative; display: block; height: 8px; border-radius: 9999px; background: {t["muted"]};"><span style="display: block; width: {w:.0f}%; height: 100%; border-radius: 9999px; background: {t["pri"] if me else t["g300"]};"></span>{brk}</span>'
               f'<span style="text-align: end; font-weight: 600; font-variant-numeric: tabular-nums;">{ar(str(v))}</span></li>')
    cst = (f'<div style="display: flex; flex-direction: column; gap: 12px;"><ol style="margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px;">{rk}</ol>'
           f'<p style="margin: 0; font-size: 12px; line-height: 18px; color: {t["mut"]};">شكاوى مصعّدة لكل ١٠٠ ألف اشتراك. القيم توضيحية داخل النطاق الذي تنشره الهيئة (٢ إلى ٢٣١، وأغلب المشغّلين بين ٢ و٣٣). الشريط الأخير مقطوع لأنه خارج المقياس.</p>'
           f'<div style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: {t["g50"]}; border: 1px solid {t["border"]}; font-size: 13px;"><span style="display: flex; color: {t["pri"]};">{ic("trending-down", 16)}</span>'
           f'<span style="flex: 1;">قبل تشغيل ميزان: <b style="font-weight: 600;">٢١</b> · الآن: <b style="font-weight: 600;">٩</b></span>{u.badge("مثال توضيحي", "neutral")}</div></div>')
    ccard = u.card(cst, 'ترتيب الشكاوى المصعّدة', 'مؤشر تجربة المستخدمين، هيئة الاتصالات والفضاء والتقنية', u.badge('مثال توضيحي', 'neutral'), icon='landmark', style='flex: 1 1 360px;')

    ev = lambda icon, tone, title: (f'<span style="display: inline-flex; align-items: center; gap: 8px;"><span style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; '
                                    f'background: {dict(pri=t["priTint"], info=t["infoBg"], warn=t["warnBg"], danger=t["dangerBg"], muted=t["muted"])[tone]}; color: {dict(pri=t["pri"], info=t["infoTx"], warn=t["warnTx"], danger=t["dangerTx"], muted=t["label"])[tone]};">{ic(icon, 14)}</span><span style="font-weight: 500;">{title}</span></span>')
    sysu = lambda n: f'<span style="display: inline-flex; align-items: center; gap: 6px; color: {t["label"]};"><span style="display: flex; color: {t["mut"]};">{ic("server", 14)}</span>{n}</span>'
    usr = lambda n, r: f'<span style="display: inline-flex; align-items: center; gap: 6px;"><span style="display: flex; color: {t["mut"]};">{ic("user-round", 14)}</span>{n}</span>' + sub(t, r)
    hs = lambda h: f'<span dir="ltr" style="font-size: 12px; color: {t["mut"]}; font-variant-numeric: tabular-nums;">{h}</span>'
    I = ltr('INC-1207-004')
    rows = [
        ['١:٠٤ م', ev('scan-qr-code', 'info', 'تحقق من شهادة'), ltr('MZC-004171'), f'<span style="color: {t["label"]};">زائر صفحة التحقق</span>', 'النتيجة: موثّقة', hs('c41e…7d02')],
        ['١:٠٢ م', ev('file-badge', 'pri', 'إصدار الشهادات'), I, sysu('ميزان'), '٤٥ شهادة موقّعة رقميًا', hs('9f2c…a41b')],
        ['١:٠١ م', ev('wallet', 'pri', 'قيد استحقاق · مسبق الدفع'), I, sysu('محرك الاستحقاق'), 'تمديد صلاحية ١٧ باقة · ٦٨ ساعة', hs('5b77…e390')],
        ['١:٠١ م', ev('receipt', 'pri', 'قيد استحقاق · مفوتر'), I, sysu('محرك الاستحقاق'), '٢٨ خطًا · ١١٢ ساعة غير محتسبة · فاتورة ديسمبر', hs('e80a…1c5f')],
        ['١:٠٠ م', ev('message-square', 'info', 'رسالة عودة الخدمة'), I, sysu('ميزان'), '٤٥ مستلمًا · وصلت ٤٥', hs('2d19…b6aa')],
        ['١:٠٠ م', ev('circle-check', 'pri', 'عودة الخدمة'), I, sysu('نظام مراقبة الشبكة'), 'مدة الانقطاع ٤ ساعات', hs('71f3…0e84')],
        ['١١:٠٠ ص', ev('refresh-cw', 'info', 'رسالة تحديث'), I, sysu('ميزان'), '٤٥ مستلمًا · وصلت ٣٧', hs('a6c2…94d1')],
        ['٩:١٢ ص', ev('eye', 'warn', 'كشف رقم كامل'), ltr('055 ••• 4471'), usr('خالد الدوسري', 'دعم العملاء'), 'السبب المسجّل: اتصال من صاحب الخط', hs('08be…f217')],
        ['٩:٠٥ ص', ev('bell-ring', 'info', 'رسالة الإبلاغ الأول'), I, sysu('ميزان'), 'بعد تأكيد العطل من مصدرين · وصلت ٣٧ من ٤٥', hs('f402…6c3e')],
        ['٩:٠٢ ص', ev('snowflake', 'pri', 'تحديد الخطوط وتجميد الصلاحية'), I, sysu('محرك الاستحقاق'), '٤٥ خطًا · ١٧ باقة مجمّدة · القاعدة: الإصدار ٣', hs('3a95…d7b0')],
        ['٩:٠٠ ص', ev('triangle-alert', 'danger', 'رصد العطل'), I, sysu('نظام مراقبة الشبكة'), 'توقف ٣ مواقع خلوية · قطع كيبل', hs('b1d8…42f6')],
    ]
    tabs = u.tabs(['الكل', 'الأعطال', 'الرسائل', 'الاستحقاقات', 'الشهادات', 'القواعد', 'الوصول للبيانات'], 0)
    bar = f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 0 16px 12px;">{tabs}<span style="flex: 1;"></span>{u.inp("رقم عطل أو شهادة أو خط", width="220px", icon="search", idx="q")}{u.select("اليوم", 110, "calendar")}{u.btn("تصدير CSV", "outline", "download")}</div>'
    tb = u.table(['الوقت', 'الحدث', 'المرجع', 'المنفّذ', 'التفاصيل', ('البصمة', 'end')], rows, dense=True, foot=u.pager('عرض ١–١١ من ٢٬٨٤٠ حدثًا اليوم'))
    acard = u.card(bar + tb, 'سجل التدقيق', 'كل حدث ببصمة مرتبطة بما قبله. السجل لا يُعدَّل ولا يُحذف.', u.badge('السلسلة سليمة', 'success', icon='shield-check'), flush=True, pad=16, gap=14, style='padding-bottom: 12px;')
    acard = acard.replace('padding: 0 16px;">' + '<div style="display: flex; align-items: center; gap: 10px;', 'padding: 0 16px;"><div style="display: flex; align-items: center; gap: 10px;')
    head = u.page_head('shield-check', 'السجل والامتثال', 'سجل واحد يربط العطل بالخطوط المتأثرة والاستحقاق والرسالة وقيد الفاتورة.', u.btn('تقرير الهيئة', 'default', 'file-down'))
    return u.shell('audit', [('ميزان', 'Main.dc.html'), 'السجل والامتثال'], head + f'<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch;">{rcard}{ccard}</div>' + acard)


# ---------------------------------------------------------------- settings
def settings(t=LIGHT):
    u = UI(t)
    val = lambda v, d='rtl': f'<span dir="{d}" style="display: flex; align-items: center; height: 36px; box-sizing: border-box; padding: 0 12px; border-radius: 10px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]}; text-align: start;">{v}</span>'
    g2 = lambda *xs: '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">' + ''.join(xs) + '</div>'
    op = u.card(g2(u.field('اسم المشغّل', val('مشغّل تجريبي')), u.field('اسم المرسل في الرسائل النصية', val('OPERATOR', 'ltr'), 'يظهر للعميل بدل الرقم.'), u.field('نطاق صفحة التحقق', val('verify.operator.example', 'ltr')),
                   u.field('المنطقة الزمنية', u.select('الرياض (GMT+3)', '100%')), u.field('لغة الرسائل الافتراضية', toggle(u, ['العربية', 'English', 'حسب لغة العميل'], 2)), u.field('الأرقام في اللوحة', toggle(u, ['عربية ١٢٣', 'لاتينية 123'], 0))),
                'المشغّل', 'يظهر في الرسائل والشهادات وصفحة التحقق', icon='radio-tower', style='flex: 1.4 1 520px;')

    def src(icon, name, desc, status, tone='success'):
        return (f'<div style="display: flex; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid {t["border"]};"><span style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 8px; background: {t["muted"]}; color: {t["label"]}; flex-shrink: 0;">{ic(icon, 18)}</span>'
                f'<span style="flex: 1; min-width: 0;"><span style="display: block; font-weight: 500;">{name}</span><span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{desc}</span></span>{u.badge(status, tone, dot=True)}{u.btn("إعداد", "ghost", None, "sm")}</div>')
    srcs = u.card(f'<div style="margin-top: -12px;">{src("activity", "نظام مراقبة الشبكة", "مصدر أحداث الأعطال · آخر حدث ١:٠٠ م", "متصل · محاكاة")}{src("receipt", "نظام الفوترة", "قيود عدم الاحتساب وتمديد الصلاحية", "متصل · محاكاة")}'
                  f'{src("message-square", "بوابة الرسائل النصية", "من الرقم الرسمي للمشغّل", "متصلة")}{src("smartphone", "تطبيق المشغّل", "إشعارات عبر Wi-Fi", "متصل")}{src("mail", "البريد الإلكتروني", "للعملاء الذين سجّلوا بريدًا", "متصل")}'
                  f'{src("webhook", "Webhook للأنظمة الأخرى", "لم يُضبط بعد", "غير مفعّل", "neutral")}</div>', 'مصادر البيانات والقنوات', 'ميزان يقرأ من أنظمة المشغّل القائمة ولا يعيد بناءها', icon='plug', style='flex: 1 1 400px;')
    role = lambda n, i, r, perms: [f'<span style="display: inline-flex; align-items: center; gap: 10px;">{u.avatar(i, 28, True)}<span style="font-weight: 500;">{n}</span></span>', r, perms, u.badge('نشط', 'success', dot=True)]
    rl = u.card(u.table(['العضو', 'الدور', 'الصلاحيات', 'الحالة'], [role('سارة القحطاني', 'سق', 'مشرفة تجربة العملاء', 'إدارة كاملة'), role('فيصل العنزي', 'فع', 'عمليات الشبكة', 'الأعطال والخريطة'),
                                                                 role('نوف الشمري', 'نش', 'الامتثال', 'السجل، تقرير الهيئة، اعتماد القواعد'), role('خالد الدوسري', 'خد', 'دعم العملاء', 'الخطوط وكشف الأرقام')]),
                'الأعضاء والأدوار', '٤ أعضاء', u.btn('دعوة عضو', 'outline', 'plus', 'sm'), flush=True, style='flex: 1.4 1 520px;')
    swrow = lambda lab, desc, on=True: (f'<div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 12px 0; border-top: 1px solid {t["border"]};"><div><span style="display: block; font-weight: 500;">{lab}</span>'
                                       f'<span style="display: block; font-size: 13px; line-height: 20px; color: {t["mut"]};">{desc}</span></div>{u.switch(on, lab)}</div>')
    dt = u.card(f'<div style="margin-top: -12px;">{swrow("بيئة المحاكاة", "أبراج ومشتركون وهميون. تظهر شارة «بيانات محاكاة» في كل شاشة.")}{swrow("تقنيع أرقام الخطوط", "تظهر آخر أربعة أرقام فقط لغير المخوّلين.")}{swrow("موافقة ثانية على تغيير القواعد", "من عضو بدور الامتثال.")}'
                f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 0 0; border-top: 1px solid {t["border"]};"><span style="font-weight: 500;">مدة الاحتفاظ بالسجل</span>{u.select("٥ سنوات", 130)}</div></div>',
                'البيانات والخصوصية', 'بيانات العملاء لا تخرج من بيئة المشغّل', icon='lock', style='flex: 1 1 400px;')
    head = u.page_head('settings', 'الإعدادات', 'هوية المشغّل، مصادر البيانات، الأعضاء، والخصوصية.', u.btn('حفظ التغييرات', 'default', 'save'))
    tabs = f'<div>{u.tabs(["عام", "التكاملات", "الأعضاء والأدوار", "الإشعارات", "الأمان"], 0)}</div>'
    row = lambda a, b: f'<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start;">{a}{b}</div>'
    return u.shell('set', [('ميزان', 'Main.dc.html'), 'الإعدادات'], head + tabs + row(op, srcs) + row(rl, dt))


SCREENS = [
    dict(file='Certificates.dc.html', title='لوحة ٨ · الشهادات', doc='ميزان · الشهادات', fn=certificates, row='c2'),
    dict(file='Compliance.dc.html', title='لوحة ٩ · السجل والامتثال', doc='ميزان · السجل والامتثال', fn=compliance, row='c2'),
    dict(file='Rules.dc.html', title='لوحة ٧ · قواعد الاستحقاق', doc='ميزان · قواعد الاستحقاق', fn=rules, row='c3'),
    dict(file='Settings.dc.html', title='لوحة ١٠ · الإعدادات', doc='ميزان · الإعدادات', fn=settings, row='c3'),
]
