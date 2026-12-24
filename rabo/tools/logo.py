"""Logotipo: letras (Lilita One, OFL) + a Zuleica renderizada. uso: python3 logo.py"""
import os
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets")
F=ImageFont.truetype(A+"/ui/lilita.ttf",190)
im=Image.new("RGBA",(1000,520),(0,0,0,0))
def word(t,cx,cy,ang,top,bot):
    w=int(F.getlength(t))+80;h=270;m=Image.new("L",(w,h));ImageDraw.Draw(m).text((40,20),t,font=F,fill=255)
    g=Image.new("RGBA",(w,h));d=ImageDraw.Draw(g)
    for y in range(h):
        k=min(1,max(0,(y-55)/150));d.line([(0,y),(w,y)],fill=tuple(int(a+(b-a)*k) for a,b in zip(top,bot))+(255,))
    o=Image.new("RGBA",(w,h))
    big=m.filter(ImageFilter.MaxFilter(21));o.paste((45,18,45,255),(0,10),big);o.paste((45,18,45,255),(0,0),big)
    g.putalpha(m);o.alpha_composite(g)
    hl=ImageChops.subtract(m,ImageChops.offset(m,0,7));o.paste((255,255,235,190),(0,0),hl.point(lambda v:v*3//4))
    o=o.rotate(ang,expand=True,resample=Image.BICUBIC);im.alpha_composite(o,(cx-o.width//2,cy-o.height//2))
word("RABO",430,140,5,(255,240,130),(255,150,30))
word("SOLTO",520,345,-3,(190,255,110),(40,165,70))
z=Image.open(A+"/characters/zuleica.webp").convert("RGBA").crop((400,0,600,200)).resize((300,300),Image.LANCZOS)
im.alpha_composite(z,(690,0))
im=im.crop(im.getbbox());im.save(A+"/ui/logo.webp",quality=92);print(im.size)
