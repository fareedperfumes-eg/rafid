# -*- coding: utf-8 -*-
"""HTML/CSS figure kit: WeasyPrint does not shape Arabic inside SVG text."""
import html
def E(s): return html.escape(s, quote=False)
def box(ar, en='', cls='fb', sub=''):
    s=f'<div class="{cls}"><span class="fa">{E(ar)}</span>'
    if en: s+=f'<span class="fe" dir="ltr">{E(en)}</span>'
    if sub: s+=f'<span class="fs">{E(sub)}</span>'
    return s+'</div>'
def row(items, gap='2mm', align='stretch', extra=''):
    return f'<div class="frow" style="gap:{gap};align-items:{align};{extra}">'+''.join(items)+'</div>'
def arrow(d='l', cls='farr'):
    g={'l':'←','r':'→','u':'↑','d':'↓'}[d]
    return f'<div class="{cls}">{g}</div>'
def col(items, gap='1.5mm', extra=''):
    return f'<div class="fcol" style="gap:{gap};{extra}">'+''.join(items)+'</div>'
def band(txt, cls='fband'):
    return f'<div class="{cls}">{txt}</div>'
def note(txt):
    return f'<div class="fnote">{txt}</div>'
def wrap(inner, cls=''):
    # never nest a frame inside a frame: a figure builder that already wrapped
    # its content must not be wrapped again by its caller (a nested frame makes
    # the inner box wider than its frame by its own borders and shifts it)
    if inner.lstrip().startswith('<div class="figbox'):
        return inner
    return f'<div class="figbox {cls}">'+inner+'</div>'

def mindmap(center, branches, cols=3):
    """branches: list of (title, [subitems])"""
    cells=[]
    for t,subs in branches:
        li=''.join(f'<div class="mm-s">{E(s)}</div>' for s in subs)
        cells.append(f'<div class="mm-b"><div class="mm-t">{E(t)}</div>{li}</div>')
    return (f'<div class="figbox mm"><div class="mm-c">{E(center)}</div>'
            f'<div class="mm-grid" style="grid-template-columns:repeat({cols},1fr)">'+''.join(cells)+'</div></div>')

def mindmap(center, branches, cols=3):
    """branches: list of (title, [subitems])"""
    cells=[]
    for t,subs in branches:
        li=''.join(f'<div class="mm-s">{E(s)}</div>' for s in subs)
        cells.append(f'<div class="mm-b"><div class="mm-t">{E(t)}</div>{li}</div>')
    return (f'<div class="figbox mm"><div class="mm-c">{E(center)}</div>'
            f'<div class="mm-grid" style="grid-template-columns:repeat({cols},1fr)">'+''.join(cells)+'</div></div>')
