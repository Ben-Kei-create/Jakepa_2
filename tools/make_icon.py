import math, sys
from PIL import Image, ImageDraw, ImageFilter
S=4096; out=sys.argv[1]
img=Image.new('RGB',(S,S))
px=img.load()
# 背景：紫の放射グラデーション
c0=(0x5a,0x26,0xa8); c1=(0x1b,0x0d,0x35)
bg=Image.new('RGB',(512,512)); bp=bg.load()
for y in range(512):
  for x in range(512):
    d=min(1,math.hypot(x-256,y-230)/330)
    bp[x,y]=tuple(int(c0[i]+(c1[i]-c0[i])*d) for i in range(3))
img=bg.resize((S,S),Image.BICUBIC)
# 金色の光の筋
rays=Image.new('L',(S,S),0); rd=ImageDraw.Draw(rays)
cx,cy=S//2,int(S*0.45)
for i in range(0,360,16):
  a0=math.radians(i); a1=math.radians(i+8); R=S*1.2
  rd.polygon([(cx,cy),(cx+R*math.cos(a0),cy+R*math.sin(a0)),(cx+R*math.cos(a1),cy+R*math.sin(a1))],fill=70)
mask=Image.new('L',(S,S),0); md=ImageDraw.Draw(mask)
for r in range(40,0,-1):
  rr=S*0.75*r/40; md.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=int(255*(1-r/40)**0.8))
from PIL import ImageChops
rays=ImageChops.multiply(rays,mask)
img.paste(Image.new('RGB',(S,S),(255,210,63)),(0,0),rays)
d=ImageDraw.Draw(img)
def coin(x,y,r,tilt=1.0,edge=True):
  # 厚みのあるコイン
  th=int(r*0.16)
  if edge: d.ellipse([x-r,y-r*tilt+th,x+r,y+r*tilt+th],fill=(176,108,10))
  d.ellipse([x-r,y-r*tilt,x+r,y+r*tilt],fill=(255,200,40))
  d.ellipse([x-r*0.86,y-r*0.86*tilt,x+r*0.86,y+r*0.86*tilt],fill=(240,170,20))
  d.ellipse([x-r*0.78,y-r*0.78*tilt,x+r*0.78,y+r*0.78*tilt],fill=(255,214,70))
# 下に積まれたコイン
for k,(x,y,r) in enumerate([(1050,3350,520),(3050,3330,540),(1650,3600,560),(2500,3620,560),(2050,3420,540)]):
  for j in range(5,-1,-1): coin(x,y-j*120,r,0.32)
# まんなかの大きいコイン
R=1250; X,Y=S//2,int(S*0.45)
d.ellipse([X-R,Y-R+150,X+R,Y+R+150],fill=(150,90,8))
coin(X,Y,R,1.0,False)
# ドットの「J」
J=["..#######","..#######","......##.","......##.","......##.","......##.","......##.","##....##.","##....##.",".######..","..####..."]
p=150; w=len(J[0])*p; h=len(J)*p; ox=X-w//2+p//2; oy=Y-h//2
for yy,row in enumerate(J):
  for xx,ch in enumerate(row):
    if ch=='#':
      d.rectangle([ox+xx*p+30,oy+yy*p+30,ox+xx*p+p+30,oy+yy*p+p+30],fill=(170,100,8))
for yy,row in enumerate(J):
  for xx,ch in enumerate(row):
    if ch=='#':
      d.rectangle([ox+xx*p,oy+yy*p,ox+xx*p+p-1,oy+yy*p+p-1],fill=(255,247,200))
# きらっ
def spark(x,y,s):
  d.polygon([(x,y-s),(x+s*0.22,y-s*0.22),(x+s,y),(x+s*0.22,y+s*0.22),(x,y+s),(x-s*0.22,y+s*0.22),(x-s,y),(x-s*0.22,y-s*0.22)],fill=(255,255,240))
spark(X-820,Y-760,230); spark(X+1050,Y-300,160); spark(X+700,Y+980,120)
img=img.resize((1024,1024),Image.LANCZOS)
img.save(out)
