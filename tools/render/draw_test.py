"""Times one full draw of the Hive map at a view (her monitor), with parts hidden. JSON as speed_test.py."""
import json, sys
src = open('/home/claude/scripts/editor_shots.py').read()
head = src.split("with sync_playwright() as p:")[0]
exec(compile(head.replace("build, out, shots = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])", "build, shots = sys.argv[1], json.loads(sys.argv[2]); out='/tmp/speed'"), 'h', 'exec'))
body = src.split("with sync_playwright() as p:")[1].split("        if s.get('js')")[0]
measure = '''
        if s.get('hide'): pg.add_style_tag(content=s['hide'] + '{display:none !important}'); pg.wait_for_timeout(1500)
        t = pg.evaluate("""async () => { const m = document.querySelector('svg.hm-map'); const v = m.getAttribute('viewBox').split(' ').map(Number);
          const times = []; for (let k = 0; k < 4; k++) { const t0 = performance.now(); v[0] += v[2] * 0.05 * (k % 2 ? -1 : 1);
            m.setAttribute('viewBox', v.join(' ')); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); times.push(performance.now() - t0); }
          return times; }""")
        print(f"{s['name']:30s} draw ms: " + ' '.join(f'{x:6.0f}' for x in t), flush=True)
        pg.close()
'''
exec(compile("with sync_playwright() as p:" + body + measure, 'draw', 'exec'))
