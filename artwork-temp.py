from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
import numpy as np
import random as r
import math as m
import re

r.seed(19)
rng=np.random.default_rng(23)
out=Path('public/art')
out.mkdir(exist_ok=True)
def rgb(h): return tuple(bytes.fromhex(h))
def save(im,key,size):
    im=im.resize(size,Image.Resampling.LANCZOS)
    grain=rng.normal(0,8,(*np.asarray(im).shape[:2],1))
    Image.fromarray(np.clip(np.asarray(im)+grain,0,255).astype('uint8')).save(out/(key+'.webp'),quality=87)
def grad(w,h,cs):
    a=np.array([rgb(c) for c in cs])
    v=np.array([np.interp(np.linspace(0,len(a)-1,h),range(len(a)),col) for col in a.T]).T
    return Image.fromarray(np.repeat(v[:,None,:],w,axis=1).astype('uint8'))
def ball(d,x,y,radius,c): d.ellipse((x-radius,y-radius,x+radius,y+radius),fill='#'+c)
def scene(k,sky,sun,layers,style):
    w,h=1920,740
    im=grad(w,h,sky)
    d=ImageDraw.Draw(im)
    for _ in range(570):
        x,y=r.randrange(w),r.randrange(330)
        ball(d,x,y,r.uniform(.3,1.8),r.choice([sun,sky[1],'fffade']))
    x,y=1365,315
    overlay=im.copy()
    ball(ImageDraw.Draw(overlay),x,y,235,sun)
    im=Image.blend(im,overlay.filter(ImageFilter.GaussianBlur(105)),.38)
    d=ImageDraw.Draw(im)
    ball(d,x,y,183,sun)
    for i in range(50):
        a,b=r.randint(600,1890),r.randint(100,415)
        d.ellipse((a,b,a+r.randint(20,350),b+r.randint(1,6)),fill='#'+sky[2])
    for i,c in enumerate(layers):
        base=410+i*78
        curve=[]
        freq=r.uniform(.004,.012)
        for xx in range(0,w+5,4):
            yy=base+70*m.sin(xx*freq+i)+12*m.sin(xx*.03)+r.uniform(-4,4)
            if style in ('city','sea'): yy=base+30*m.sin(xx*.011+i)-abs(xx-1300)*.09+r.uniform(-3,3)
            if style=='road': yy=base-abs(xx-1310)*.28+16*m.sin(xx*.019)+r.uniform(-2,2)
            curve.append((xx,yy))
        d.polygon(curve+[(w,h),(0,h)],fill='#'+c)
        if style=='city':
            for xx,yy in curve[::3+i*2]:
                bw=r.randint(10,44)
                top=int(yy-r.random()**3*(135 if abs(xx-1365)>120 else 52))
                d.rectangle((xx,top,xx+bw,yy+20),fill='#'+c)
                if r.random()<.21: d.line((xx+4,top,xx+4,top-r.randint(5,42)),fill='#'+c,width=2)
                for a in range(xx+4,xx+bw-2,6):
                    for b in range(top+3,int(yy),8):
                        if r.random()<.28: d.rectangle((a,b,a+2,b+2),fill='#'+r.choice([sun,sky[2],sky[1]]))
        elif style!='sea' and i==len(layers)-1:
            for xx,yy in curve:
                t=r.random()**4*135+6
                for z in range(4):
                    j=yy-t+z*t/5
                    d.polygon([(xx,j),(xx-t*.13,j+t*.48),(xx+t*.13,j+t*.48)],fill='#'+c)
    if style in ('city','sea'):
        im.paste(grad(w,174,[layers[1],layers[-1]]),(0,566))
        for _ in range(2600):
            xx,yy=r.randrange(w),r.randint(566,740)
            c=r.choice(layers)
            if abs(xx-1365)<abs(r.gauss(0,112)) and r.random()<.68: c=r.choice([sun,sky[2],sky[-1]])
            d.line((xx,yy,xx+r.randint(2,52),yy),fill='#'+c,width=r.randint(1,3))
    if style=='road':
        d.polygon([(1310,555),(1630,740),(900,740)],fill='#191836')
        for x1 in (950,1575): d.line((1310,555,x1,740),fill='#'+sun,width=6)
        for v in [.05,.12,.23,.45,.83]: d.line((1310-v*35,555+v*185,1310-v*45,555+v*235),fill='#fff5cf',width=int(12*v))
    if style!='city':
        for i in range(9):
            a,b=r.randint(970,1230),r.randint(170,295)
            d.line([(a,b),(a+11,b+4),(a+22,b-4)],fill='#'+layers[-1],width=3)
    save(im,k,(1600,617))
    return im.crop((980,0,1720,740))

city=scene('night',['201956','7442ae','ed6683','ffab78'],'ffdd99',['b94f7a','6b386d','40286b','171934'],'city')
sea=scene('resting',['254a75','438fb2','fbaf8e','fbd3a4'],'ffe6b3',['84789b','56699a','214973','0d2f55'],'sea')
hills=scene('running',['962e65','fe5657','ff9950','ffc363'],'fff3a7',['eb6345','b33849','772441','381937'],'hill')
road=scene('driving',['26275d','7645bc','ea63b3','ff9861'],'ffe9ae',['c75397','743a97','3e2671','201943'],'road')
trees=scene('studying',['15527a','4baba8','a4dca3','ffe195'],'ffedbc',['52a08f','2c7f7c','206164','123846'],'hill')

palette=['151335 f0533f ffc89a','2041ac 62c3e4 f7e0bc','164136 83b075 f6eac1','491930 ea484e ffaf80','372264 9674dc f4bedb','262329 878593 f8ecdb','162c62 3483ae f9b538','621941 e26398 ffeeae']
rows=re.findall(r"^  \['(\w+)', ['\"](.+?)['\"], '(\w+)',",Path('src/mocks/catalog.ts').read_text(),re.M)
assert len(rows)==40
for i,(key,title,artist) in enumerate(rows):
    dark,mid,light=palette[(i*3)%8].split()
    im=grad(800,800,[dark,mid,light])
    d=ImageDraw.Draw(im)
    kind=i%7
    if i in (0,5,7,11,17):
        im={0:city,5:trees,7:hills,11:sea,17:road}[i].resize((800,800))
    elif kind==1:
        y,x=np.mgrid[-1:1:800j,-1:1:800j]
        a=np.sin(23*np.sqrt(x*x+y*y)+5*np.sin(4*x+2*y)+3*np.cos(5*y)+x*10)
        b=np.clip((a*.75+.5+y*.22),0,1)[:,:,None]
        im=Image.fromarray((np.array(rgb(mid))*(1-b)+np.array(rgb(light))*b).astype('uint8'))
    elif kind==2:
        for j in range(22):
            d.rounded_rectangle((50+j*13,35+j*16,750-j*13,970),radius=357-j*13,fill='#'+[light,dark,mid][j%3])
        im=im.rotate(18,Image.Resampling.BICUBIC,fillcolor='#'+dark)
    elif kind==3:
        for j in range(650):
            x,y=r.randrange(800),r.randrange(800)
            d.line((x,y,x+r.randrange(210),y-r.randrange(6)),fill='#'+r.choice([dark,mid,light]),width=r.randrange(1,6))
        im=im.filter(ImageFilter.GaussianBlur(3)).rotate(-16,fillcolor='#'+dark)
        d=ImageDraw.Draw(im)
        font=ImageFont.truetype('arialbi.ttf',114)
        for j,word in enumerate(title.upper().split()[:3]): d.text((50,265+j*100),word[:8],font=font,fill='#fff9e7')
    elif kind==4:
        ball(d,400,348,275,light)
        for j in range(10):
            curve=[(x,385+44*j+62*m.sin(x*.008+j*.52)+r.gauss(0,6)) for x in range(800)]
            d.polygon(curve+[(800,800),(0,800)],fill='#'+[dark,mid][j%2])
    elif kind==5:
        for j in range(180):
            dx=260*m.cos(j/58)
            dy=260*m.sin(j/58)
            d.ellipse((130+dx,130+dy,670+dx,670+dy),outline='#'+light,width=2)
    elif kind==6:
        for j in range(12):
            x,y=r.randint(0,650),r.randint(0,650)
            d.rectangle((x,y,x+185,y+185),fill='#'+r.choice([light,mid,dark]))
        ball(d,400,400,195,dark)
        ball(d,400,400,125,light)
    else:
        for j in range(42):
            t=j*.15
            x,y=400+230*m.cos(t),400+230*m.sin(t)
            ball(d,x,y,140,[dark,mid,light][j%3])
    if kind not in (3,1) or i==17:
        d=ImageDraw.Draw(im)
        font=ImageFont.truetype('arialbd.ttf',33)
        d.text((400,64),' '.join(artist.replace('_',' ').upper()),font=font,anchor='mm',fill='#fffce5')
    save(im,key,(440,440))
