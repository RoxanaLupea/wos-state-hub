# Renders drawn ground shapes (draw_shapes.py) the way the map lays them: a flat base colour, each layer's shapes in
# its colour, on the tile grid seen from the game's angle, a tile TILE_PX across. For comparing with her game frames.
#   python3 render_shapes.py SHAPES.json OUT.png WIDTH HEIGHT TILE_PX '{"base":"#d8dbef","shade":"#c6cce2"}' [centre_x centre_y]
import json, sys, math, cairosvg
shapes, out, W, H, T = json.load(open(sys.argv[1])), sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
colours = json.loads(sys.argv[6])
cx, cy = (float(sys.argv[7]), float(sys.argv[8])) if len(sys.argv) > 8 else (0.0, 0.0)
P = shapes['period']
a, b, c, d = T / 2, -T / 2 / math.sqrt(2), -T / 2, -T / 2 / math.sqrt(2)   # tile x -> right/up, tile y -> left/up
e = W / 2 - (a * cx + c * cy); f = H / 2 - (b * cx + d * cy)
defs, body = '', f'<rect width="{W}" height="{H}" fill="{colours["base"]}"/>'
for name, paths in shapes['layers'].items():
    if name not in colours: continue
    # the shapes repeated over the picture (a renderer's pattern would draw them blurred at tile units)
    defs += f'<clipPath id="{name}-one"><rect width="{P}" height="{P}"/></clipPath><path id="{name}" d="{" ".join(paths)}" fill="{colours[name]}" fill-rule="evenodd" clip-path="url(#{name}-one)"/>'
    span = int(max(W, H) / T * 2 / P) + 3
    copies = ''.join(f'<use href="#{name}" x="{i * P}" y="{j * P}"/>' for i in range(-span, span) for j in range(-span, span)
                     if True)
    body += f'<g transform="matrix({a} {b} {c} {d} {e} {f})">{copies}</g>'
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><defs>{defs}</defs>{body}</svg>'
cairosvg.svg2png(bytestring=svg.encode(), write_to=out)
