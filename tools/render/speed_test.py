"""Pans the Hive map in the editor (her monitor, 2560 x 1440) and measures frame times, with and without parts of
the map. Usage: python3 speed_test.py BUILD JSON   JSON: [{"name":..,"x":..,"y":..,"tile":..,"hide":"css selector"}]"""
import json, sys, math
src = open('/home/claude/scripts/editor_shots.py').read()
head = src.split("with sync_playwright() as p:")[0]
exec(compile(head.replace("build, out, shots = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])", "build, shots = sys.argv[1], json.loads(sys.argv[2]); out='/tmp/speed'"), 'h', 'exec'))
body = src.split("with sync_playwright() as p:")[1].split("        if s.get('js')")[0]
measure = '''
        if s.get('hide'): pg.add_style_tag(content=s['hide'] + '{display:none !important}'); pg.wait_for_timeout(1500)
        box = pg.eval_on_selector('svg.hm-map', 'e => { const r = e.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; }')
        pg.evaluate("window.__f = []; (function loop(t){ window.__f.push(t); requestAnimationFrame(loop); })(performance.now())")
        pg.keyboard.press('h'); pg.wait_for_timeout(300); pg.mouse.move(box[0], box[1]); pg.mouse.down()
        for k in range(40): pg.mouse.move(box[0] + 12 * k, box[1] + 6 * k)
        for k in range(40): pg.mouse.move(box[0] + 480 - 12 * k, box[1] + 240 - 6 * k)
        pg.mouse.up(); pg.wait_for_timeout(300)
        f = pg.evaluate("window.__f"); d = [b - a for a, b in zip(f, f[1:])]; d = d[5:]
        d.sort(); n = len(d)
        print(f"{s['name']:28s} frames {n:3d}  median {d[n//2]:6.1f} ms  slowest10% {d[int(n*0.9)]:6.1f} ms  total {f[-1]-f[0]:7.0f} ms", flush=True)
        pg.close()
'''
code = "with sync_playwright() as p:" + body + measure
exec(compile(code, 'speed', 'exec'))
