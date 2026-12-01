import re,base64,io
from PIL import Image
s=open("photo.js").read()
raw=base64.b64decode(re.search(r"base64,([^']+)",s).group(1))
face=Image.open(io.BytesIO(raw)).convert("RGB")
for n,size,pad in [("icon-192.png",192,0),("icon-512.png",512,0),("icon-maskable-512.png",512,0.18),("apple-touch-icon.png",180,0)]:
    bg=Image.new("RGB",(size,size),(15,107,79))
    inner=int(size*(1-2*pad))
    bg.paste(face.resize((inner,inner),Image.LANCZOS),((size-inner)//2,(size-inner)//2))
    bg.save(n)
