"""Shows the app icons where they appear, for Roxanne to check: the iPhone and Android home-screen icons (real size
and large) and the Chrome tab in a light and a dark browser (real size and large).
Usage: python3 tools/icons/preview_icons.py OUT_FOLDER
Writes OUT_FOLDER/icons-phone.png (her phone, 384 x 832 at 2.8125) and OUT_FOLDER/icons-laptop.png (her laptop,
1536 x 864 at 1.25).
"""
import base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ICONS = Path(__file__).resolve().parents[2] / 'public' / 'icons'
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)


def data_url(name, kind='image/png', text=None):
    raw = text.encode() if text is not None else (ICONS / name).read_bytes()
    return f'data:{kind};base64,' + base64.b64encode(raw).decode()


tab_svg = (ICONS / 'favicon.svg').read_text()
# The tab icon in each browser mode, forced, so both show on one screen
FOX = {'light': data_url('', 'image/svg+xml', tab_svg.replace('#l{display:none}', '#l{display:none}#k{display:inline}')),
       'dark': data_url('', 'image/svg+xml', tab_svg.replace('#l{display:none}', '#k{display:none}'))}
APPLE, MASK = data_url('apple-touch-icon.png'), data_url('maskable-512.png')
CHROME = {'light': ('#DEE1E6', '#FFFFFF', '#1F1F1F'), 'dark': ('#202124', '#35363A', '#E8EAED')}


def tab(mode, scale):
    bar, active, text = CHROME[mode]
    s = scale
    return (f'<div style="background:{bar};padding:{8*s}px {8*s}px 0;border-radius:{8*s}px {8*s}px 0 0">'
            f'<div style="display:inline-flex;align-items:center;gap:{8*s}px;background:{active};color:{text};'
            f'border-radius:{8*s}px {8*s}px 0 0;padding:{8*s}px {12*s}px;font:{12*s}px Arial;white-space:nowrap">'
            f'<img src="{FOX[mode]}" style="width:{16*s}px;height:{16*s}px">1458 State Hub</div></div>')


def caption(t):
    return f'<div style="font:600 13px Arial;color:#555;margin:18px 0 8px">{t}</div>'


def home(size_ios, size_android, big):
    return (f'<div style="display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap">'
            f'<img src="{APPLE}" style="width:{size_ios}px;border-radius:{size_ios*0.2237}px">'
            f'<img src="{APPLE}" style="width:{big}px;border-radius:{big*0.2237}px"></div>'
            + caption('Android (cut to a circle)') +
            f'<div style="display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap">'
            f'<img src="{MASK}" style="width:{size_android}px;border-radius:50%">'
            f'<img src="{MASK}" style="width:{big}px;border-radius:50%"></div>')


def page(width, big, tab_big):
    body = (caption('iPhone home screen') + home(60, 56, big)
            + caption('Chrome tab, light browser') + tab('light', 1) + '<div style="height:10px"></div>' + tab('light', tab_big)
            + caption('Chrome tab, dark browser') + tab('dark', 1) + '<div style="height:10px"></div>' + tab('dark', tab_big))
    return f'<html><body style="margin:0;padding:6px 20px;background:#F1F1F3;width:{width-40}px">{body}</body></html>'


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, (w, h, scale, big, tab_big) in {'icons-phone': (384, 832, 2.8125, 150, 1.8),
                                     'icons-laptop': (1536, 864, 1.25, 180, 3)}.items():
        pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale)
        pg.set_content(page(w, big, tab_big))
        pg.screenshot(path=str(OUT / f'{name}.png'))
        pg.close()
    browser.close()
print('written to', OUT)
