# Ground straight from her game shots (her, 20 Dec 05:52): a clean stretch of one shot, things standing on the
# ground painted out from the ground around them, then made to repeat without seams (shifted by half and blended).
import cv2, numpy as np, sys
def clean(shot, box, tones):
    a = cv2.resize(cv2.imread(shot), (1080, 2340))
    x0, y0, x1, y1 = box; a = a[y0:y1, x0:x1].copy()
    f = a.astype(np.float32); hs = cv2.cvtColor(a, cv2.COLOR_BGR2HSV)
    # ground: near one of the area's tones (BGR), and not saturated
    d = np.min([np.linalg.norm(f - np.array(t[::-1], np.float32), axis=2) for t in tones], axis=0)
    junk = ((d > 26) | (hs[..., 1] > 70)).astype(np.uint8)
    junk = cv2.morphologyEx(junk, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    junk = cv2.dilate(junk, np.ones((17, 17), np.uint8))
    return cv2.inpaint(a, junk*255, 15, cv2.INPAINT_TELEA), junk
def seamless(img):
    h, w = img.shape[:2]; s = np.roll(np.roll(img, h//2, 0), w//2, 1).astype(np.float32)
    # weight: the shifted copy in the middle, the original near its own (now inner) seams
    yy, xx = np.mgrid[0:h, 0:w]; wy = np.abs(yy - h/2)/(h/2); wx = np.abs(xx - w/2)/(w/2)
    wgt = np.clip(np.maximum(wx, wy)*1.0, 0, 1)[..., None]
    wgt = wgt**3
    o = img.astype(np.float32)
    return (o*(1-wgt) + s*wgt).astype(np.uint8)
