# Draws traced layers (trace_layer.py) the way the game shows them: light ground, each layer's dark shapes; in a fade,
# shapes only in the going layer, only in the coming layer, and in both take the tones measured in her shot.
# Covered areas (filled from around them) are outlined, dashed, so she can see where the outline is not the game's.
#   python3 show_traced.py OUT.png W H light dark  A.svg            one layer
#   python3 show_traced.py OUT.png W H light dark  A.svg B.svg onlyA onlyB      a fade (onlyA/onlyB: R,G,B)
import sys, re, cairosvg
out, W, H, light, dark = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
rgb = lambda s: 'rgb(%s)' % s
def part(f, i): return re.findall(r'id="%s" d="([^"]*)"' % i, open(f).read())[0]
body = f'<rect width="{W}" height="{H}" fill="{rgb(light)}"/>'
if len(sys.argv) == 7:
    A = part(sys.argv[6], 'shapes'); covered = part(sys.argv[6], 'covered')
    body += f'<path d="{A}" fill="{rgb(dark)}" fill-rule="evenodd"/>'
else:
    A, B = part(sys.argv[6], 'shapes'), part(sys.argv[7], 'shapes')
    onlyA, onlyB = sys.argv[8], sys.argv[9]
    covered = part(sys.argv[6], 'covered')
    body += (f'<defs><clipPath id="a"><path d="{A}" clip-rule="evenodd"/></clipPath>'
             f'<clipPath id="b"><path d="{B}" clip-rule="evenodd"/></clipPath></defs>'
             f'<path d="{A}" fill="{rgb(onlyA)}" fill-rule="evenodd"/><path d="{B}" fill="{rgb(onlyB)}" fill-rule="evenodd"/>'
             f'<g clip-path="url(#a)"><path d="{B}" fill="{rgb(dark)}" fill-rule="evenodd"/></g>')
body += f'<path d="{covered}" fill="none" stroke="#ff2d8a" stroke-width="3" stroke-dasharray="10 8"/>'
cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{body}</svg>'.encode(), write_to=out)
