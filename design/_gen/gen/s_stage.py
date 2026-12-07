# -*- coding: utf-8 -*-
"""«وضع العرض»: the same incident, full screen, for the room. Dark, fixed 1440x900."""
from lib import *
from s_gov import qr_svg

STEPS = [('الرصد', '٩:٠٠ ص'), ('المتأثرون', '٩:٠٢ ص'), ('الإبلاغ', '٩:٠٥ ص'), ('التحديث', '١١:٠٠ ص'), ('عودة الخدمة', '١:٠٠ م'), ('الحقوق', '١:٠١ م'), ('الشهادات', '١:٠٢ م')]


def stage(live=True):
    t = dict(DARK); t['bg'] = '#080D16'
    u = UI(t)
    cur = 3 if live else 6
    view = 'stage-dark' if live else 'stage-dark-restored'

    # ---- top bar
    clock = '١١:٠٥' if live else '١:٢٠'
    ampm = 'ص' if live else 'م'
    state = u.badge('العطل قائم · ساعتان و٥ دقائق', 'danger', dot=True) if live else u.badge('عادت الخدمة · دام العطل ٤ ساعات', 'success', dot=True)
    top = (f'<header style="display: flex; align-items: center; gap: 16px; height: 64px; box-sizing: border-box; padding: 0 24px; border-bottom: 1px solid {t["border"]}; flex-shrink: 0;">'
           f'<span style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 10px; background: {t["pri"]}; color: {t["priFg"]};">{ic("scale", 20)}</span>'
           f'<div style="display: flex; flex-direction: column;"><span style="font-size: 16px; line-height: 22px; font-weight: 700;">ميزان</span><span style="font-size: 12px; line-height: 16px; color: {t["mut"]};">وضع العرض · مشغّل تجريبي</span></div>'
           f'<span aria-hidden="true" style="width: 1px; height: 28px; background: {t["border"]};"></span>'
           f'<div style="display: flex; align-items: center; gap: 10px; min-width: 0;"><span style="font-size: 15px; font-weight: 600; white-space: nowrap;">قطع كيبل ألياف · حي الياسمين، الرياض</span>{state}</div>'
           f'<span style="flex: 1;"></span>{u.badge("بيانات محاكاة", "warn", icon="flask-conical")}'
           f'<div style="display: flex; align-items: baseline; gap: 6px; padding: 0 4px;"><span style="font-size: 26px; line-height: 32px; font-weight: 700; font-variant-numeric: tabular-nums;">{clock}</span><span style="font-size: 14px; color: {t["mut"]};">{ampm} · الاثنين ٧ ديسمبر</span></div>'
           f'{u.btn("العودة إلى اللوحة", "outline", "minimize-2", href="IncidentLive.dc.html" if live else "IncidentRestored.dc.html")}</header>')

    # ---- narrative panel
    def num(v, label, sub, tone=None):
        c = {'danger': t['dangerTx'], 'pri': t['pri'], None: t['fg']}[tone]
        return (f'<div style="display: flex; flex-direction: column; gap: 2px; padding: 10px 16px; border-radius: 12px; border: 1px solid {t["border"]}; background: {t["card"]}; min-width: 0;">'
                f'<span style="font-size: 13px; line-height: 18px; color: {t["mut"]};">{label}</span>'
                f'<span style="font-size: 32px; line-height: 38px; font-weight: 700; color: {c}; font-variant-numeric: tabular-nums; white-space: nowrap;">{v}</span>'
                f'<span style="font-size: 12px; line-height: 18px; color: {t["mut"]};">{sub}</span></div>')

    def person(icon, who, kind, line, now, tone):
        bg, bd, fg = {'info': (t['infoBg'], t['infoBd'], t['infoTx']), 'pri': (t['priTint'], t['sa200'], t['priTx']), 'warn': (t['warnBg'], t['warnBd'], t['warnTx'])}[tone]
        return (f'<li style="list-style: none; display: flex; align-items: center; gap: 12px; padding: 9px 14px; border-radius: 12px; border: 1px solid {t["border"]}; background: {t["card"]};">'
                f'<span style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: {t["muted"]}; color: {t["label"]}; flex-shrink: 0;">{ic(icon, 20)}</span>'
                f'<span style="flex: 1; min-width: 0;"><span style="display: block; font-size: 15px; line-height: 22px; font-weight: 600;">{who} <span style="font-weight: 400; color: {t["mut"]};">· {kind}</span></span>'
                f'<span style="display: block; font-size: 12px; line-height: 18px; color: {t["mut"]};">{line}</span></span>'
                f'<span style="display: inline-flex; align-items: center; height: 28px; padding: 0 10px; border-radius: 8px; border: 1px solid {bd}; background: {bg}; color: {fg}; font-size: 13px; font-weight: 600; white-space: nowrap;">{now}</span></li>')

    if live:
        eyebrow = 'المرحلة ٤ من ٧ · التحديث الدوري'
        head = 'انقطع الكيبل. ٤٥ خطًا عرفت السبب وموعد العودة قبل أن تتصل.'
        nums = (num('٤٥', 'خطًا متأثرًا', '٢٨ مفوترًا و١٧ مسبق الدفع', 'danger') + num('٣٧', 'وصلهم الإبلاغ', 'في ٥ دقائق · ٨ يصلهم عند العودة')
                + num('٢:٠٥', 'ساعة منذ الانقطاع', 'العدّاد متوقف عن كل الخطوط') + num(f'١٢:٠٠{ltr("–")}١:٠٠', 'العودة المتوقعة', 'التحديث القادم ١٢:٠٠ م'))
        people = (person('receipt-text', 'نورة', 'مفوتر ١٥٠', ltr('055 ••• 4471') + ' · وصلها الإبلاغ ٩:٠٥', 'لا تُحتسب الآن', 'pri')
                  + person('hourglass', 'سلطان', 'مسبق الدفع', ltr('050 ••• 2208') + ' · باقة ٣٠ يومًا', 'الصلاحية مجمّدة', 'info')
                  + person('laptop', 'ريم', 'تعمل عن بُعد', ltr('053 ••• 9015') + ' · اجتماع ١٠:٠٠ فاتها', 'شهادة عند العودة', 'warn'))
    else:
        eyebrow = 'المرحلة ٧ من ٧ · الشهادات'
        head = 'عادت الخدمة. وصل كل خطّ حقُّه دون أن يطلبه.'
        nums = (num('٤٥', 'خطًا أُبلغ وسُوّي', 'لا شكوى ولا اتصال', 'pri') + num('٤', 'ساعات لم تُحتسب', 'من ٩:٠٠ ص إلى ١:٠٠ م')
                + num('١٨٠', 'ساعة خطّ أُعيدت', '١١٢ للمفوتر و٦٨ تمديدًا للمسبق', 'pri') + num('٤٥', 'شهادة انقطاع', 'صدرت في دقيقتين من العودة'))
        people = (person('receipt-text', 'نورة', 'مفوتر ١٥٠', ltr('055 ••• 4471') + ' · سطر في فاتورة ديسمبر', 'خصم ٠٫٨٣ ر.س', 'pri')
                  + person('hourglass', 'سلطان', 'مسبق الدفع', ltr('050 ••• 2208') + ' · تنتهي الباقة ٢٢ ديسمبر ٦:٣٠ م', '+٤ ساعات صلاحية', 'info')
                  + person('laptop', 'ريم', 'تعمل عن بُعد', ltr('053 ••• 9015') + ' · أرسلتها لجهة عملها', 'شهادة موثّقة', 'warn'))

    qr = (f'<div style="display: flex; align-items: center; gap: 14px; padding: 10px 12px; border-radius: 12px; border: 1px solid {t["sa200"]}; background: {t["priSub"]};">'
          f'<span style="display: flex; padding: 6px; border-radius: 8px; background: #FFFFFF;">{qr_svg("join" if live else "cert", 68)}</span>'
          f'<div style="flex: 1; min-width: 0;"><span style="display: block; font-size: 15px; line-height: 22px; font-weight: 600;">{"جرّبها من جوّالك" if live else "امسح وتحقق من شهادة ريم"}</span>'
          f'<span style="display: block; font-size: 13px; line-height: 20px; color: {t["mut"]};">{"امسح الرمز واختر أحد العملاء الثلاثة. يصلك ما يصله في اللحظة نفسها." if live else "تفتح صفحة التحقق العامة على جوّالك، دون حساب ولا تطبيق."}</span>'
          f'{ltr("demo.operator.example/j/YSM4" if live else "verify.operator.example", f"display: block; margin-top: 2px; font-size: 12px; color: {t[chr(112)+chr(114)+chr(105)+chr(84)+chr(120)]}; text-align: right;")}</div></div>')

    panel = (f'<section style="flex: 0 0 520px; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">'
             f'<div><span style="display: block; font-size: 13px; line-height: 20px; font-weight: 600; color: {t["pri"]};">{eyebrow}</span>'
             f'<h1 style="margin: 6px 0 0; font-size: 28px; line-height: 38px; font-weight: 700; text-wrap: balance;">{head}</h1></div>'
             f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">{nums}</div>'
             f'<div><h2 style="margin: 0 0 8px; font-size: 13px; line-height: 20px; font-weight: 600; color: {t["mut"]};">عطل واحد وثلاثة عملاء</h2><ul style="margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px;">{people}</ul></div>{qr}</section>')

    # ---- map
    tone = 'danger' if live else 'success'
    pins = ''.join(u.dot(view, k) for k in PTS[view]['pts'] if k[0] in 'kf')
    pins += u.pin(view, 't1', 'YSM-014', 'radio-tower', tone, '١٧ خطًا') + u.pin(view, 't2', 'YSM-017', 'radio-tower', tone, '١٦ خطًا') + u.pin(view, 't3', 'YSM-021', 'radio-tower', tone, '١٢ خطًا')
    pins += u.pin(view, 'cut', 'قطع الكيبل · ٩:٠٠ ص', 'unplug', 'danger', selected=True) if live else u.pin(view, 'cut', 'لُحم الكيبل · ١٢:٥٢ م', 'cable', 'pri', selected=True)
    lg = lambda sw, s: f'<span style="display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;">{sw}{s}</span>'
    area = f'<span aria-hidden="true" style="width: 12px; height: 12px; border-radius: 3px; background: {"rgba(240,68,56,0.3)" if live else "rgba(61,175,110,0.25)"}; border: 1.5px {"solid" if live else "dashed"} {t["danger"] if live else t["pri"]};"></span>'
    ok = f'<span aria-hidden="true" style="width: 16px; height: 3px; border-radius: 2px; background: #53B0FD;"></span>'
    dead = f'<span aria-hidden="true" style="width: 16px; height: 0; border-top: 3px dashed {t["danger"]};"></span>'
    legend = (f'<div style="position: absolute; right: 12px; top: 12px; display: flex; align-items: center; gap: 14px; height: 36px; box-sizing: border-box; padding: 0 14px; border-radius: 10px; background: rgba(11,18,32,0.88); border: 1px solid {t["border"]}; font-size: 12px; color: {t["label"]};">'
              f'{lg(area, "منطقة التأثر" if live else "منطقة العطل المنتهي")}{lg(ok, "ليف يعمل")}{lg(dead, "ليف مقطوع") if live else ""}</div>')
    mp = u.mapbox(view, pins + legend, 'خريطة حي الياسمين في وضع العرض: مسار الليف، نقطة القطع، الأبراج الثلاثة ومنطقة التأثر', radius=16)

    # ---- stepper + presenter controls
    st = ''
    for i, (name, tm) in enumerate(STEPS):
        if i < cur:
            node = f'<span style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 9999px; background: {t["pri"]}; color: {t["priFg"]};">{ic("check", 16, sw=3)}</span>'
            tc = t['label']
        elif i == cur:
            c = t['warn'] if live else t['pri']
            node = (f'<span style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; box-sizing: border-box; border-radius: 9999px; border: 2px solid {c}; background: {t["card"]}; color: {c}; font-size: 13px; font-weight: 700; box-shadow: 0 0 0 4px {"rgba(253,176,34,0.18)" if live else "rgba(61,175,110,0.2)"};">{ar(i + 1)}</span>')
            tc = t['fg']
        else:
            node = f'<span style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; box-sizing: border-box; border-radius: 9999px; border: 2px dashed {t["g300"]}; color: {t["faint"]}; font-size: 13px; font-weight: 600;">{ar(i + 1)}</span>'
            tc = t['faint']
        bar = '' if i == len(STEPS) - 1 else f'<span aria-hidden="true" style="flex: 1; height: 2px; margin: 0 10px; border-radius: 2px; background: {t["pri"] if i < cur else t["border"]};"></span>'
        st += (f'<li aria-current="{"step" if i == cur else "false"}" style="list-style: none; display: flex; align-items: center; flex: {"0 0 auto" if i == len(STEPS) - 1 else "1 1 0"}; min-width: 0;">'
               f'<span style="display: flex; align-items: center; gap: 10px;">{node}<span style="display: flex; flex-direction: column;"><span style="font-size: 14px; line-height: 20px; font-weight: {700 if i == cur else 500}; color: {tc}; white-space: nowrap;">{name}</span>'
               f'<span style="font-size: 12px; line-height: 16px; color: {t["mut"] if i <= cur else t["faint"]}; font-variant-numeric: tabular-nums; white-space: nowrap;">{tm}</span></span></span>{bar}</li>')
    if live:
        ctl = u.btn('السابق', 'outline', 'chevron-right') + u.btn('التالي: عودة الخدمة', 'default', icon_end='chevron-left', href='StageDone.dc.html')
    else:
        ctl = u.btn('السابق', 'outline', 'chevron-right', href='Stage.dc.html') + u.btn('إعادة العرض', 'default', 'rotate-ccw', href='Stage.dc.html')
    hints = f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: {t["mut"]}; white-space: nowrap;">{u.kbd("←")}{u.kbd("→")} تنقّل {u.kbd("Esc")} خروج</span>'
    foot = (f'<footer style="display: flex; align-items: center; gap: 24px; height: 88px; box-sizing: border-box; padding: 0 24px; border-top: 1px solid {t["border"]}; background: {t["card"]}; flex-shrink: 0;">'
            f'<ol aria-label="مراحل العطل" style="flex: 1; min-width: 0; display: flex; align-items: center; margin: 0; padding: 0;">{st}</ol>'
            f'<div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">{ctl}</div>{hints}</footer>')

    return (f'<div dir="rtl" style="width: 100%; height: 900px; box-sizing: border-box; display: flex; flex-direction: column; background: {t["bg"]}; font-family: {FONT}; color: {t["fg"]}; font-size: 14px; line-height: 20px; overflow: hidden;">'
            f'{top}<main style="flex: 1; min-height: 0; box-sizing: border-box; display: flex; align-items: center; gap: 24px; padding: 20px 24px;">'
            f'<div style="display: flex; align-items: stretch; gap: 24px; width: 100%;">{panel}<div style="flex: 1; min-width: 0;">{mp}</div></div></main>{foot}</div>')


SCREENS = [
    dict(file='Stage.dc.html', title='وضع العرض · أثناء العطل (المرحلة ٤ من ٧)', doc='ميزان — وضع العرض', fn=lambda: stage(True), theme=DARK, row='c3', w=1440, h=900),
    dict(file='StageDone.dc.html', title='وضع العرض · بعد العودة (المرحلة ٧ من ٧)', doc='ميزان — وضع العرض، بعد العودة', fn=lambda: stage(False), theme=DARK, row='c3', w=1440, h=900),
]
