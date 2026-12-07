# -*- coding: utf-8 -*-
"""Mizan design generator: Saudi Soft tokens + shadcn/ui anatomy as static inline-styled markup."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(HERE)
ICONS = json.load(open(os.path.join(BASE, 'icons.json')))
PTS = json.load(open(os.path.join(BASE, 'maps', 'points.json')))
BLOB = {
    'detail-live': '/_blob/27778de9aab9eb6764fd33cc338c9689',
    'detail-restored': '/_blob/763fe5d723bba37f978ac127a6dec1aa',
    'dash-light': '/_blob/efa0a49d006c5b1a6ebd488203d9ec02',
    'dash-dark': '/_blob/83882ec9053f323e68ed84e00e96d0b6',
    'live': '/_blob/f19e63bed7849282b38738b7208f1afc',
    'stage-dark': '/_blob/e72cf3acfbcd9b11ed142d7f78b21efb',
    'phone': '/_blob/0cab94b8bcb53ae8b631d8a43e282010',
    'stage-dark-restored': '/_blob/a2eb74a55b7a1633c47ab653b0593a3f',
}
FONT = "'IBM Plex Sans Arabic', 'Work Sans', ui-sans-serif, system-ui, sans-serif"

LIGHT = dict(
    name='light', bg='#FCFCFD', card='#FFFFFF', fg='#0D121C', label='#384250', mut='#4D5761', faint='#9DA4AE',
    border='#E5E7EB', muted='#F3F4F6', g50='#F9FAFB', g300='#D2D6DB',
    pri='#1B8354', priFg='#FFFFFF', priSub='#F3FCF6', priTint='rgba(27,131,84,0.10)', priTx='#166A45',
    sa100='#DFF6E7', sa200='#B8EACB', sa300='#88D8AD', sa400='#54C08A', sa800='#14573A',
    danger='#D92D20', dangerBg='#FEF3F2', dangerBd='#FECDCA', dangerTx='#B42318',
    success='#079455', successBg='#ECFDF3', successBd='#ABEFC6', successTx='#067647',
    warn='#DC6803', warnBg='#FFFAEB', warnBd='#FEDF89', warnTx='#B54708',
    info='#1570EF', infoBg='#EFF8FF', infoBd='#B2DDFF', infoTx='#175CD3',
    c1='#1B8354', c2='#54C08A', c3='#14573A', c4='#88D8AD', c5='#25935F',
    e1='0 1px 2px 0 rgba(16,24,40,0.05)', e2='0 1px 3px 0 rgba(16,24,40,0.1), 0 1px 2px 0 rgba(16,24,40,0.06)',
    e3='0 4px 8px -2px rgba(16,24,40,0.1), 0 2px 4px -2px rgba(16,24,40,0.06)',
    e5='0 20px 24px -4px rgba(16,24,40,0.08), 0 8px 8px -4px rgba(16,24,40,0.03)',
    e6='0 24px 48px -12px rgba(16,24,40,0.18)', overlay='rgba(13,18,28,0.4)',
    kpi='linear-gradient(135deg, rgba(27,131,84,0.10), rgba(27,131,84,0) 70%)', kpiBd='rgba(27,131,84,0.14)',
    hover='#F3F4F6', mapBg='#EEF1EC', pinBg='#FFFFFF',
)
DARK = dict(
    name='dark', bg='#0F1724', card='#0B1220', fg='#FFFFFF', label='#D0D5DD', mut='#B0B8C4', faint='#6B7789',
    border='#2A3447', muted='#1C2536', g50='#141C2B', g300='#3D4A5C',
    pri='#3DAF6E', priFg='#0B1220', priSub='#0C1F16', priTint='rgba(61,175,110,0.14)', priTx='#88D8AD',
    sa100='#0F2A1C', sa200='#14573A', sa300='#1B8354', sa400='#25935F', sa800='#1F6B42',
    danger='#F04438', dangerBg='rgba(240,68,56,0.15)', dangerBd='rgba(240,68,56,0.4)', dangerTx='#FDA29B',
    success='#47CD89', successBg='rgba(7,148,85,0.15)', successBd='rgba(71,205,137,0.4)', successTx='#75E0A7',
    warn='#FDB022', warnBg='rgba(220,104,3,0.15)', warnBd='rgba(253,176,34,0.4)', warnTx='#FEC84B',
    info='#53B0FD', infoBg='rgba(21,112,239,0.15)', infoBd='rgba(83,176,253,0.4)', infoTx='#84CAFF',
    c1='#3DAF6E', c2='#25935F', c3='#1B8354', c4='#3DBA78', c5='#2F8F5A',
    e1='0 1px 2px 0 rgba(0,0,0,0.3)', e2='0 2px 4px -1px rgba(0,0,0,0.35)', e3='0 4px 8px -2px rgba(0,0,0,0.4)',
    e5='0 16px 32px -8px rgba(0,0,0,0.5)', e6='0 24px 48px -12px rgba(0,0,0,0.55)', overlay='rgba(0,0,0,0.55)',
    kpi='linear-gradient(135deg, rgba(61,175,110,0.14), rgba(61,175,110,0) 70%)', kpiBd='rgba(61,175,110,0.2)',
    hover='#1C2536', mapBg='#0B0F17', pinBg='#0B1220',
)

_AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def ar(v):
    """Arabic-Indic digits with Arabic separators."""
    s = v if isinstance(v, str) else f'{v:,}'
    return s.replace(',', '٬').replace('.', '٫').replace('%', '٪').translate(_AR)


def ic(name, size=16, color='currentColor', sw=2, style=''):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0;{style}">{ICONS[name]}</svg>')


def ltr(s, extra=''):
    return f'<span dir="ltr" style="unicode-bidi: isolate; font-variant-numeric: tabular-nums;{extra}">{s}</span>'


class UI:
    def __init__(self, t):
        self.t = t

    # ---------- primitives ----------
    def badge(self, text, tone='neutral', icon=None, dot=False, solid=False):
        t = self.t
        m = {
            'neutral': (t['card'], t['border'], t['label']),
            'muted': (t['muted'], 'transparent', t['label']),
            'success': (t['successBg'], t['successBd'], t['successTx']),
            'warn': (t['warnBg'], t['warnBd'], t['warnTx']),
            'danger': (t['dangerBg'], t['dangerBd'], t['dangerTx']),
            'info': (t['infoBg'], t['infoBd'], t['infoTx']),
            'pri': (t['priSub'], t['sa200'], t['priTx']),
        }
        bg, bd, fg = m[tone]
        if solid:
            bg, bd, fg = {'danger': (t['danger'], t['danger'], '#FFFFFF'), 'pri': (t['pri'], t['pri'], t['priFg'])}[tone]
        dotc = {'success': t['success'], 'warn': t['warn'], 'danger': t['danger'], 'info': t['info'], 'pri': t['pri']}.get(tone, t['faint'])
        inner = ''
        if dot:
            inner += f'<span aria-hidden="true" style="width: 6px; height: 6px; border-radius: 9999px; background: {dotc if not solid else fg};"></span>'
        if icon:
            inner += ic(icon, 12)
        return (f'<span style="display: inline-flex; align-items: center; gap: 4px; height: 22px; box-sizing: border-box; padding: 0 8px; border-radius: 9999px; '
                f'border: 1px solid {bd}; background: {bg}; color: {fg}; font-size: 12px; line-height: 16px; font-weight: 500; white-space: nowrap;">{inner}{text}</span>')

    def btn(self, label, variant='default', icon=None, size='md', href=None, icon_end=None, full=False, aria=None):
        t = self.t
        h, px, fs = {'md': (36, 16, 14), 'sm': (32, 12, 13), 'lg': (40, 20, 14)}[size]
        v = {
            'default': f'background: {t["pri"]}; color: {t["priFg"]}; border: 1px solid {t["pri"]}; box-shadow: {t["e1"]};',
            'outline': f'background: {t["card"]}; color: {t["fg"]}; border: 1px solid {t["border"]}; box-shadow: {t["e1"]};',
            'secondary': f'background: {t["muted"]}; color: {t["fg"]}; border: 1px solid transparent;',
            'ghost': f'background: transparent; color: {t["fg"]}; border: 1px solid transparent;',
            'destructive': f'background: {t["danger"]}; color: #FFFFFF; border: 1px solid {t["danger"]}; box-shadow: {t["e1"]};',
            'soft': f'background: {t["priTint"]}; color: {t["priTx"]}; border: 1px solid transparent;',
        }[variant]
        pad = f'padding: 0 {px}px;' if label else f'padding: 0; width: {h}px;'
        st = (f'display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: {h}px; box-sizing: border-box; {pad} '
              f'border-radius: 10px; font-size: {fs}px; font-weight: 500; white-space: nowrap; flex-shrink: 0; {v}' + (' width: 100%;' if full else ''))
        inner = (ic(icon, 16) if icon else '') + (label or '') + (ic(icon_end, 16) if icon_end else '')
        al = f' aria-label="{aria}"' if aria else ''
        if href:
            return f'<a href="{href}"{al} style="{st}">{inner}</a>'
        return f'<button type="button"{al} style="{st}">{inner}</button>'

    def card(self, body, title=None, desc=None, action='', pad=20, gap=16, style='', flush=False, icon=None):
        t = self.t
        head = ''
        if title:
            ih = f'<span style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: {t["priTint"]}; color: {t["pri"]};">{ic(icon, 16)}</span>' if icon else ''
            d = f'<p style="margin: 2px 0 0; font-size: 13px; line-height: 20px; color: {t["mut"]};">{desc}</p>' if desc else ''
            head = (f'<div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 0 {pad}px;">'
                    f'<div style="display: flex; align-items: center; gap: 10px; min-width: 0;">{ih}<div style="min-width: 0;"><h2 style="margin: 0; font-size: 16px; line-height: 24px; font-weight: 600;">{title}</h2>{d}</div></div>'
                    f'<div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">{action}</div></div>')
        bpad = '0' if flush else f'0 {pad}px'
        return (f'<section style="display: flex; flex-direction: column; gap: {gap}px; padding: {pad}px 0; border-radius: 12px; border: 1px solid {t["border"]}; '
                f'background: {t["card"]}; box-shadow: {t["e1"]}; min-width: 0; box-sizing: border-box; {style}">{head}<div style="padding: {bpad}; min-width: 0;">{body}</div></section>')

    def kpi(self, icon, label, value, footer='', unit='', tone=None):
        t = self.t
        u = f'<span style="font-size: 13px; font-weight: 500; color: {t["mut"]}; margin-inline-start: 6px;">{unit}</span>' if unit else ''
        return (f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 16px; border-radius: 12px; border: 1px solid {t["kpiBd"]}; background: {t["kpi"]}, {t["card"]}; min-width: 0;">'
                f'<div style="display: flex; align-items: center; gap: 8px; font-size: 13px; line-height: 20px; font-weight: 500; color: {t["mut"]};"><span style="color: {t["pri"]}; display: flex;">{ic(icon, 18)}</span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{label}</span></div>'
                f'<p style="margin: 0; font-size: 28px; line-height: 36px; font-weight: 700; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; white-space: nowrap;">{value}{u}</p>'
                f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; line-height: 16px; color: {t["mut"]}; min-height: 22px;">{footer}</div></div>')

    def tabs(self, items, active=0, full=False):
        t = self.t
        out = ''
        for i, it in enumerate(items):
            on = i == active
            out += (f'<button type="button" role="tab" aria-selected="{"true" if on else "false"}" style="display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 12px; '
                    f'border-radius: 8px; border: 1px solid {"transparent"}; background: {t["card"] if on else "transparent"}; box-shadow: {t["e1"] if on else "none"}; '
                    f'color: {t["fg"] if on else t["mut"]}; font-size: 13px; font-weight: 500; white-space: nowrap;{" flex: 1;" if full else ""}">{it}</button>')
        return f'<div role="tablist" style="display: {"flex" if full else "inline-flex"}; align-items: center; height: 36px; box-sizing: border-box; padding: 3px; border-radius: 10px; background: {t["muted"]};">{out}</div>'

    def select(self, label, width=160, icon=None):
        t = self.t
        return (f'<button type="button" aria-haspopup="listbox" style="display: inline-flex; align-items: center; justify-content: space-between; gap: 8px; height: 36px; width: {width}px; box-sizing: border-box; padding: 0 12px; '
                f'border-radius: 10px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]}; color: {t["fg"]}; font-size: 14px; white-space: nowrap;">'
                f'<span style="display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; text-overflow: ellipsis;">{ic(icon, 16, t["mut"]) if icon else ""}{label}</span>{ic("chevron-down", 16, t["faint"])}</button>')

    def inp(self, placeholder='', value='', width='100%', icon=None, idx='f'):
        t = self.t
        i = f'<span style="position: absolute; inset-inline-start: 12px; top: 10px; display: flex; color: {t["mut"]};">{ic(icon, 16)}</span>' if icon else ''
        ps = 36 if icon else 12
        v = f' value="{value}"' if value else ''
        return (f'<span style="position: relative; display: inline-flex; width: {width};">{i}<input id="{idx}" type="text" placeholder="{placeholder}"{v} style="height: 36px; width: 100%; box-sizing: border-box; '
                f'padding: 0 12px; padding-inline-start: {ps}px; border-radius: 10px; border: 1px solid {t["border"]}; background: {t["card"]}; box-shadow: {t["e1"]}; color: {t["fg"]}; font-family: inherit; font-size: 14px;"></span>')

    def switch(self, on=True, label='مفعّل'):
        t = self.t
        return (f'<button type="button" role="switch" aria-checked="{"true" if on else "false"}" aria-label="{label}" style="display: inline-flex; align-items: center; width: 36px; height: 20px; padding: 2px; box-sizing: border-box; '
                f'border-radius: 9999px; border: 0; background: {t["pri"] if on else t["g300"]}; justify-content: {"flex-end" if on else "flex-start"}; flex-shrink: 0;">'
                f'<span style="width: 16px; height: 16px; border-radius: 9999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.2);"></span></button>')

    def check(self, on=True):
        t = self.t
        if on:
            return f'<span aria-hidden="true" style="display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 4px; background: {t["pri"]}; color: {t["priFg"]}; flex-shrink: 0;">{ic("check", 12, sw=3)}</span>'
        return f'<span aria-hidden="true" style="display: inline-block; width: 16px; height: 16px; box-sizing: border-box; border-radius: 4px; border: 1px solid {t["g300"]}; background: {t["card"]}; flex-shrink: 0;"></span>'

    def progress(self, pct, color=None, h=6, track=None):
        t = self.t
        return (f'<span role="img" aria-label="{ar(str(pct))}٪" style="display: block; height: {h}px; border-radius: 9999px; background: {track or t["muted"]}; overflow: hidden; flex: 1; min-width: 40px;">'
                f'<span style="display: block; height: 100%; width: {pct}%; border-radius: 9999px; background: {color or t["pri"]};"></span></span>')

    def kbd(self, s):
        t = self.t
        return f'<kbd dir="ltr" style="display: inline-flex; align-items: center; height: 20px; padding: 0 6px; border-radius: 6px; border: 1px solid {t["border"]}; background: {t["card"]}; color: {t["mut"]}; font-family: inherit; font-size: 11px; font-weight: 500;">{s}</kbd>'

    def avatar(self, initials, size=32, round_=False, bg=None, fg=None):
        t = self.t
        return (f'<span aria-hidden="true" style="display: inline-flex; align-items: center; justify-content: center; width: {size}px; height: {size}px; border-radius: {"9999px" if round_ else "8px"}; '
                f'background: {bg or t["muted"]}; color: {fg or t["label"]}; font-size: {max(11, size // 3 + 1)}px; font-weight: 600; flex-shrink: 0;">{initials}</span>')

    def sep(self, m=0):
        return f'<div role="separator" style="height: 1px; background: {self.t["border"]}; margin: {m}px 0;"></div>'

    def alert(self, title, desc, tone='info', icon='info', action=''):
        t = self.t
        bg, bd, fg = {'info': (t['infoBg'], t['infoBd'], t['infoTx']), 'warn': (t['warnBg'], t['warnBd'], t['warnTx']),
                      'success': (t['successBg'], t['successBd'], t['successTx']), 'danger': (t['dangerBg'], t['dangerBd'], t['dangerTx']),
                      'neutral': (t['g50'], t['border'], t['label'])}[tone]
        return (f'<div role="note" style="display: flex; align-items: flex-start; gap: 12px; padding: 12px 16px; border-radius: 12px; border: 1px solid {bd}; background: {bg}; color: {fg};">'
                f'<span style="display: flex; margin-top: 2px;">{ic(icon, 16)}</span><div style="flex: 1; min-width: 0;"><p style="margin: 0; font-size: 14px; line-height: 20px; font-weight: 600;">{title}</p>'
                f'<p style="margin: 2px 0 0; font-size: 13px; line-height: 20px; color: {t["label"] if tone != "neutral" else t["mut"]};">{desc}</p></div>{action}</div>')

    def table(self, heads, rows, widths=None, dense=False, foot='', wrap=()):
        """heads: list of (label, align). rows: list of list of html cells."""
        t = self.t
        th = ''
        for i, hd in enumerate(heads):
            lab, al = hd if isinstance(hd, tuple) else (hd, 'start')
            w = f' width: {widths[i]};' if widths and widths[i] else ''
            th += f'<th scope="col" style="height: 40px; padding: 0 12px; text-align: {al}; font-size: 13px; font-weight: 500; color: {t["mut"]}; white-space: nowrap; border-bottom: 1px solid {t["border"]};{w}">{lab}</th>'
        body = ''
        py = 8 if dense else 12
        for r, row in enumerate(rows):
            tds = ''
            last = r == len(rows) - 1
            for i, c in enumerate(row):
                al = heads[i][1] if isinstance(heads[i], tuple) else 'start'
                ws = 'normal' if i in wrap else 'nowrap'
                tds += f'<td style="padding: {py}px 12px; text-align: {al}; vertical-align: middle; white-space: {ws}; border-bottom: {"0" if last else "1px solid " + t["border"]};">{c}</td>'
            body += f'<tr class="rw">{tds}</tr>'
        return (f'<div style="overflow-x: auto;"><table style="width: 100%; border-collapse: collapse; font-size: 14px; line-height: 20px; font-variant-numeric: tabular-nums;">'
                f'<thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>{foot}')

    def pager(self, text, page=1, pages=5):
        t = self.t
        nums = ''
        for p in range(1, 4):
            on = p == page
            nums += (f'<button type="button" aria-current="{"page" if on else "false"}" style="width: 32px; height: 32px; border-radius: 8px; border: 1px solid {t["border"] if on else "transparent"}; '
                     f'background: {t["card"] if on else "transparent"}; color: {t["fg"]}; font-size: 13px; font-weight: 500;">{ar(str(p))}</button>')
        return (f'<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 20px 0; border-top: 1px solid {t["border"]}; font-size: 13px; color: {t["mut"]};">'
                f'<span>{text}</span><div style="display: flex; align-items: center; gap: 4px;">{self.btn("السابق", "ghost", "chevron-right", "sm")}{nums}'
                f'<span aria-hidden="true" style="padding: 0 4px;">…</span>{self.btn("التالي", "ghost", None, "sm", icon_end="chevron-left")}</div></div>')

    def field(self, label, control, desc='', idx=None):
        t = self.t
        d = f'<p style="margin: 0; font-size: 13px; line-height: 20px; color: {t["mut"]};">{desc}</p>' if desc else ''
        f = f' for="{idx}"' if idx else ''
        return f'<div style="display: flex; flex-direction: column; gap: 8px; min-width: 0;"><label{f} style="font-size: 14px; line-height: 20px; font-weight: 500; color: {t["label"]};">{label}</label>{control}{d}</div>'

    # ---------- map ----------
    def pin(self, view, key, label='', icon='radio-tower', tone='danger', badge='', selected=False, xy=None):
        t = self.t
        v = PTS[view]
        x, y = xy or v['pts'][key]
        c = {'danger': t['danger'], 'success': t['success'], 'warn': t['warn'], 'pri': t['pri'], 'info': t['info'], 'muted': t['faint']}[tone]
        tx = {'danger': t['dangerTx'], 'success': t['successTx'], 'warn': t['warnTx'], 'pri': t['priTx'], 'info': t['infoTx'], 'muted': t['mut']}[tone]
        if selected:
            pill = f'background: {c}; color: #FFFFFF; border: 1.5px solid {c};'
            tail = f'background: {c};'
            bb = 'background: rgba(255,255,255,0.22); color: #FFFFFF;'
        else:
            pill = f'background: {t["pinBg"]}; color: {tx}; border: 1.5px solid {c};'
            tail = f'background: {t["pinBg"]}; border-bottom: 1.5px solid {c}; border-right: 1.5px solid {c};'
            bb = f'background: {t["muted"]}; color: {t["fg"]};'
        b = f'<span style="padding: 0 6px; border-radius: 9999px; font-size: 10px; line-height: 16px; {bb}">{badge}</span>' if badge else ''
        lab = f'<span>{label}</span>' if label else ''
        return (f'<span style="position: absolute; left: {x / v["w"] * 100:.2f}%; top: {y / v["h"] * 100:.2f}%; transform: translate(-50%, -100%); display: flex; flex-direction: column; align-items: center; z-index: {3 if selected else 2};">'
                f'<span style="display: flex; align-items: center; gap: 6px; min-height: 32px; box-sizing: border-box; padding: 6px 10px; border-radius: 9999px; font-size: 12px; line-height: 16px; font-weight: 700; white-space: nowrap; '
                f'box-shadow: 0 4px 6px -1px rgba(0,0,0,0.12), 0 2px 4px -2px rgba(0,0,0,0.1); {pill}">{ic(icon, 14)}{lab}{b}</span>'
                f'<span aria-hidden="true" style="margin-top: -6px; width: 10px; height: 10px; transform: rotate(45deg); {tail}"></span></span>')

    def dot(self, view, key, tone='success', icon='radio-tower', size=24):
        t = self.t
        v = PTS[view]
        x, y = v['pts'][key]
        if not (0 <= x <= v['w'] and 0 <= y <= v['h']):
            return ''
        c = {'danger': t['danger'], 'success': t['pri'], 'warn': t['warn'], 'muted': t['faint']}[tone]
        return (f'<span aria-hidden="true" style="position: absolute; left: {x / v["w"] * 100:.2f}%; top: {y / v["h"] * 100:.2f}%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; '
                f'width: {size}px; height: {size}px; box-sizing: border-box; border-radius: 9999px; background: {t["pinBg"]}; border: 1.5px solid {c}; color: {c}; box-shadow: 0 2px 4px -1px rgba(0,0,0,0.18);">{ic(icon, size // 2 + 1)}</span>')

    def mapbox(self, view, overlays, alt, radius=12, border=True, extra=''):
        t = self.t
        v = PTS[view]
        attr = (f'<span dir="ltr" style="position: absolute; left: 8px; bottom: 8px; padding: 2px 8px; border-radius: 9999px; background: {"rgba(255,255,255,0.85)" if t["name"] == "light" else "rgba(11,18,32,0.8)"}; '
                f'color: {t["mut"]}; font-size: 10px; line-height: 16px;">© OpenStreetMap · OpenFreeMap</span>')
        bd = f'border: 1px solid {t["border"]};' if border else ''
        return (f'<div style="position: relative; width: 100%; aspect-ratio: {v["w"]} / {v["h"]}; border-radius: {radius}px; overflow: hidden; background: {t["mapBg"]}; box-sizing: border-box; {bd} {extra}">'
                f'<img src="{BLOB[view]}" alt="{alt}" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block;">{overlays}{attr}</div>')

    def map_ctrl(self):
        t = self.t
        b = lambda i, a: (f'<button type="button" aria-label="{a}" style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 0; background: {t["card"]}; color: {t["fg"]};">{ic(i, 16)}</button>')
        return (f'<div style="position: absolute; left: 12px; top: 12px; display: flex; flex-direction: column; border-radius: 10px; overflow: hidden; border: 1px solid {t["border"]}; box-shadow: {t["e3"]}; background: {t["border"]}; gap: 1px;">'
                f'{b("plus", "تكبير")}{b("minus", "تصغير")}{b("locate-fixed", "توسيط على العطل")}</div>')

    # ---------- shell ----------
    NAV = [
        ('المتابعة', [('dash', 'لوحة التحكم', 'layout-dashboard', 'Main.dc.html', None),
                      ('inc', 'الأعطال', 'triangle-alert', 'Incidents.dc.html', '٣'),
                      ('map', 'الخريطة الحية', 'map', 'LiveMap.dc.html', None)]),
        ('العملاء', [('lines', 'الخطوط المتأثرة', 'smartphone', 'Lines.dc.html', None),
                     ('msg', 'مركز الرسائل', 'message-square-text', 'Messages.dc.html', None),
                     ('cert', 'الشهادات', 'file-badge', 'Certificates.dc.html', None)]),
        ('الحوكمة', [('rules', 'قواعد الاستحقاق', 'sliders-horizontal', 'Rules.dc.html', None),
                     ('audit', 'السجل والامتثال', 'shield-check', 'Compliance.dc.html', None)]),
        ('النظام', [('stage', 'وضع العرض', 'presentation', 'Stage.dc.html', None),
                    ('set', 'الإعدادات', 'settings', 'Settings.dc.html', None)]),
    ]

    def sidebar(self, active, home='Main.dc.html'):
        t = self.t
        groups = ''
        for title, items in self.NAV:
            lis = ''
            for key, label, icon, href, badge in items:
                on = key == active
                if key == 'dash':
                    href = home
                pill = f'<span aria-hidden="true" style="position: absolute; inset-inline-start: 0; top: 8px; width: 3px; height: 20px; border-radius: 9999px; background: {t["pri"]};"></span>' if on else ''
                bd = (f'<span style="margin-inline-start: auto; min-width: 20px; height: 20px; box-sizing: border-box; padding: 0 6px; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; '
                      f'background: {t["dangerBg"]}; color: {t["dangerTx"]}; font-size: 12px; font-weight: 600;">{badge}</span>') if badge else ''
                lis += (f'<li style="list-style: none;"><a class="nv" href="{href}" aria-current="{"page" if on else "false"}" style="position: relative; display: flex; align-items: center; gap: 8px; height: 36px; box-sizing: border-box; padding: 0 12px; border-radius: 12px; '
                        f'background: {t["priTint"] if on else "transparent"}; color: {t["pri"] if on else t["fg"]}; font-size: 14px; font-weight: {600 if on else 400};">{pill}{ic(icon, 16)}<span>{label}</span>{bd}</a></li>')
            groups += (f'<div style="display: flex; flex-direction: column; padding: 8px;"><div style="display: flex; align-items: center; height: 32px; padding: 0 12px; font-size: 12px; font-weight: 500; color: {t["mut"]};">{title}</div>'
                       f'<ul style="display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0;">{lis}</ul></div>')
        head = (f'<div style="padding: 8px;"><button type="button" aria-label="تبديل مساحة العمل" style="display: flex; align-items: center; gap: 8px; width: 100%; height: 48px; box-sizing: border-box; padding: 8px; border: 0; border-radius: 12px; background: transparent; color: {t["fg"]}; text-align: start;">'
                f'<span style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: {t["pri"]}; color: {t["priFg"]}; flex-shrink: 0;">{ic("scale", 18)}</span>'
                f'<span style="display: grid; flex: 1; min-width: 0; line-height: 1.25;"><span style="font-size: 14px; font-weight: 600;">ميزان</span><span style="font-size: 12px; color: {t["mut"]};">مشغّل تجريبي · بيئة المحاكاة</span></span>'
                f'{ic("chevrons-up-down", 16, t["mut"])}</button></div>')
        foot = (f'<div style="margin-top: auto; padding: 8px; border-top: 1px solid {t["border"]};"><button type="button" aria-label="قائمة الحساب" style="display: flex; align-items: center; gap: 8px; width: 100%; height: 48px; box-sizing: border-box; padding: 8px; border: 0; border-radius: 12px; background: transparent; color: {t["fg"]}; text-align: start;">'
                f'{self.avatar("سق", 32, bg=t["sa100"], fg=t["priTx"])}<span style="display: grid; flex: 1; min-width: 0; line-height: 1.25;"><span style="font-size: 14px; font-weight: 500;">سارة القحطاني</span>'
                f'<span style="font-size: 12px; color: {t["mut"]};">مشرفة تجربة العملاء</span></span>{ic("chevrons-up-down", 16, t["mut"])}</button></div>')
        return (f'<aside aria-label="التنقل الرئيسي" style="flex: 1 1 256px; box-sizing: border-box; display: flex; flex-direction: column; background: {t["card"]}; border-inline-end: 1px solid {t["border"]};">'
                f'{head}<nav aria-label="أقسام ميزان" style="display: flex; flex-direction: column;">{groups}</nav>{foot}</aside>')

    def header(self, crumbs, dark_href=None):
        t = self.t
        bc = ''
        for i, c in enumerate(crumbs):
            last = i == len(crumbs) - 1
            lab, href = c if isinstance(c, tuple) else (c, None)
            if href and not last:
                bc += f'<li style="list-style: none; display: flex; align-items: center;"><a class="lk" href="{href}" style="color: {t["mut"]};">{lab}</a></li>'
            else:
                bc += f'<li style="list-style: none; display: flex; align-items: center; color: {t["fg"] if last else t["mut"]}; font-weight: {500 if last else 400};"{" aria-current=page" if last else ""}>{lab}</li>'
            if not last:
                bc += f'<li aria-hidden="true" style="list-style: none; display: flex; color: {t["faint"]};">{ic("chevron-left", 14)}</li>'
        light = t['name'] == 'light'
        seg = lambda icon, on, lab: (f'<span title="{lab}" style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 9999px; '
                                     f'background: {t["bg"] if on else "transparent"}; box-shadow: {"0 0 0 2px " + t["pri"] if on else "none"}; color: {t["fg"] if on else t["mut"]};">{ic(icon, 14)}</span>')
        theme = (f'<a href="{dark_href or "#"}" aria-label="تبديل المظهر: فاتح أو داكن" style="display: flex; align-items: center; gap: 4px; padding: 3px; border-radius: 9999px; background: {t["muted"]}; border: 1px solid {t["border"]};">'
                 f'{seg("sun", light, "فاتح")}{seg("moon", not light, "داكن")}</a>')
        return (f'<header style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-height: 64px; box-sizing: border-box; padding: 0 16px; border-bottom: 1px solid {t["border"]}; background: {t["bg"]};">'
                f'<button type="button" aria-label="طيّ الشريط الجانبي" style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: {t["fg"]};">{ic("panel-right", 16)}</button>'
                f'<span aria-hidden="true" style="width: 1px; height: 16px; background: {t["border"]}; margin-inline-end: 8px;"></span>'
                f'<nav aria-label="مسار التنقل"><ol style="display: flex; align-items: center; gap: 6px; margin: 0; padding: 0; font-size: 14px;">{bc}</ol></nav>'
                f'<div style="margin-inline-start: auto; display: flex; align-items: center; gap: 8px;">'
                f'{self.badge("بيانات محاكاة", "warn", icon="database")}'
                f'<button type="button" aria-label="بحث" style="display: flex; align-items: center; gap: 8px; width: 256px; height: 36px; box-sizing: border-box; padding: 0 12px; border: 0; border-radius: 10px; background: {t["muted"]}; color: {t["mut"]}; font-size: 14px;">'
                f'{ic("search", 16)}<span>ابحث عن عطل أو خط أو شهادة</span><span style="margin-inline-start: auto; display: flex;">{self.kbd("⌘K")}</span></button>'
                f'<button type="button" aria-label="الإشعارات، ٣ جديدة" style="position: relative; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 0; border-radius: 10px; background: transparent; color: {t["fg"]};">{ic("bell", 16)}'
                f'<span aria-hidden="true" style="position: absolute; top: 8px; inset-inline-end: 8px; width: 8px; height: 8px; box-sizing: border-box; border-radius: 9999px; border: 2px solid {t["bg"]}; background: {t["danger"]};"></span></button>'
                f'{theme}</div></header>')

    def page_head(self, icon, title, desc, actions='', meta=''):
        t = self.t
        return (f'<div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px;">'
                f'<div style="display: flex; align-items: flex-start; gap: 12px; min-width: 0;"><span style="display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: 12px; background: {t["priTint"]}; color: {t["pri"]}; flex-shrink: 0;">{ic(icon, 24)}</span>'
                f'<div style="min-width: 0;"><h1 style="margin: 0; font-size: 28px; line-height: 36px; font-weight: 700; letter-spacing: -0.02em;">{title}</h1>'
                f'<p style="margin: 2px 0 0; font-size: 14px; line-height: 22px; color: {t["mut"]};">{desc}</p>{meta}</div></div>'
                f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">{actions}</div></div>')

    def shell(self, active, crumbs, content, pad=24, dark_href=None, main_style='', home='Main.dc.html'):
        t = self.t
        return (f'<div dir="rtl" style="min-height: 100vh; box-sizing: border-box; display: flex; flex-wrap: wrap; background: {t["bg"]}; font-family: {FONT}; color: {t["fg"]}; font-size: 14px; line-height: 20px;">'
                f'{self.sidebar(active, home)}<div style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column;">{self.header(crumbs, dark_href)}'
                f'<main style="flex: 1; box-sizing: border-box; padding: {pad}px; display: flex; flex-direction: column; gap: 24px; min-width: 0; {main_style}">{content}</main></div></div>')


def doc(title, root, w, h, t=LIGHT, extra_css=''):
    css = (f"body{{margin:0;background:{t['bg']}}}\n"
           "a{color:inherit;text-decoration:none}\n"
           "button{font-family:inherit;cursor:pointer}\n"
           f".nv:hover,.rw:hover{{background:{t['hover']}}}\n"
           f".lk:hover{{color:{t['fg']};text-decoration:underline}}\n"
           f":focus-visible{{outline:2px solid {t['pri']};outline-offset:2px}}\n" + extra_css)
    return f'''<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<style>
{css}</style>
</helmet>
{root}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
