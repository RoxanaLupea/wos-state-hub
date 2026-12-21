import re,numpy as np,cairocffi as cairo
def load(p):
  d=re.search(r' d="([^"]*)"',open(p).read()).group(1)
  s=cairo.ImageSurface(cairo.FORMAT_A8,1200,1200); c=cairo.Context(s); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
  for q in d.split('Z'):
    q=re.findall(r'(-?[\d.]+) (-?[\d.]+)',q)
    if len(q)<3: continue
    c.move_to(float(q[0][0]),float(q[0][1])); [c.line_to(float(a),float(b)) for a,b in q[1:]]; c.close_path()
  c.fill(); s.flush(); return np.ndarray((1200,s.get_stride()),np.uint8,s.get_data())[:,:1200].copy()>127
