# Makes every app icon size from the renders in /tmp (see make-icons.mjs).
from PIL import Image, ImageDraw, ImageChops
R=Image.LANCZOS
m=Image.open('/tmp/icon-master.png').convert('RGB')
ad=Image.open('/tmp/icon-adaptive.png').convert('RGB')
mk=Image.open('/tmp/icon-mark.png').convert('RGBA')
gl=Image.open('/tmp/icon-glyph.png').convert('RGBA')
def sz(im,n): return im.resize((n,n),R)
# web + iOS + store (opaque, square: the OS rounds them)
for f,n in [('icon-192.png',192),('icon-512.png',512),('apple-touch-icon.png',180),('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',1024),('store/google-play/icon-512.png',512)]:
    sz(m,n).save(f)
# Android launcher icons
def masked(im,n,shape):
    big=sz(im,n*4).convert('RGBA');mask=Image.new('L',big.size,0);d=ImageDraw.Draw(mask)
    if shape=='round': d.ellipse((0,0,n*4-1,n*4-1),fill=255)
    else: d.rounded_rectangle((0,0,n*4-1,n*4-1),radius=int(n*4*0.2),fill=255)
    big.putalpha(mask);return big.resize((n,n),R)
for d,n in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    base=f'android/app/src/main/res/mipmap-{d}/'
    masked(m,n,'square').save(base+'ic_launcher.png')
    masked(m,n,'round').save(base+'ic_launcher_round.png')
    sz(ad,int(n*108/48)).save(base+'ic_launcher_foreground.png')
# notification icon: white silhouette on transparent
for d,n in [('mdpi',24),('hdpi',36),('xhdpi',48),('xxhdpi',72),('xxxhdpi',96)]:
    g=sz(gl,n);a=g.split()[3];w=Image.new('RGBA',(n,n),(255,255,255,0));w.putalpha(ImageChops.multiply(a,g.convert('L')));w.save(f'android/app/src/main/res/drawable-{d}/ic_stat_pf.png')
# splash screens: night background, mark centred at ~22% of the short side
import glob
def splash(path,mode):
    im=Image.open(path);W,H=im.size;bg=Image.new('RGB',(W,H),(13,14,16));s=int(min(W,H)*0.34)
    k=mk.resize((s,s),R);bg.paste(k,((W-s)//2,(H-s)//2),k);bg.save(path)
for f in glob.glob('android/app/src/main/res/drawable*/splash.png')+glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'): splash(f,None)
print('done')
