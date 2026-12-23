import cv2, numpy as np, sys
def code(n, x, y):   # the edge kinds of the grid: horizontal edge above cell (x,y) and vertical edge left of it
    v = ((x*73856093) ^ (y*19349663) ^ (n*83492791)) & 0xffffffff
    v = (v*2654435761) & 0xffffffff
    return (v >> 15) & 1
def arrangement(kind, cols, rows, folder):
    img = []
    for y in range(rows):
        row = []
        for x in range(cols):
            tl, tr, br, bl = code(1, x, y), code(1, x+1, y), code(1, x+1, y+1), code(1, x, y+1)
            row.append(cv2.imread(f'{folder}/{kind}/g-{tl}{tr}{br}{bl}.webp'))
        img.append(np.hstack(row))
    return np.vstack(img)
if __name__ == '__main__':
    a = arrangement(sys.argv[1], 6, 6, sys.argv[2]).astype(int)
    seams = [768*i for i in range(1,6)]
    d_seam = np.mean([np.abs(a[:, s]-a[:, s-1]).mean() for s in seams])
    d_in = np.mean([np.abs(a[:, s+200]-a[:, s+199]).mean() for s in seams])
    print(sys.argv[1], 'change across seams', round(d_seam,2), 'between neighbouring columns inside', round(d_in,2))
    cv2.imwrite(f'arr-{sys.argv[1]}.png', a.astype(np.uint8))
