import cv2, numpy as np, sys
exec(open('onmap_castle.py').read().replace("cen=at(624,564)","X0,Y0=int(sys.argv[3]),int(sys.argv[4]); cen=at(X0+2,Y0+2)").replace("toc(at(622,562)),toc(at(626,562)),toc(at(626,566))","toc(at(X0,Y0)),toc(at(X0+4,Y0)),toc(at(X0+4,Y0+4))"))
