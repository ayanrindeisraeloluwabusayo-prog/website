"""Prepare a product photo for the catalog: python3 pictures.py <photo> <short-name>
Saves pictures/<short-name>-<id>.webp (large) and pictures/small/ (list). Prints the file name to put in goods.csv.
The id changes with the photo, so phones always pick up a replaced picture."""
import sys,hashlib,pathlib
from PIL import Image,ImageOps
site=pathlib.Path(__file__).resolve().parent.parent/'site'/'pictures'
def add(path,name):
    im=ImageOps.exif_transpose(Image.open(path));im=im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
    fn=f"{name}-{hashlib.sha1(open(path,'rb').read()).hexdigest()[:6]}.webp"
    for size,d,q in((900,site,82),(220,site/'small',78)):
        x=im.copy();x.thumbnail((size,size),Image.LANCZOS);d.mkdir(parents=True,exist_ok=True);x.save(d/fn,quality=q,method=6)
    return fn
if __name__=='__main__':print(add(sys.argv[1],sys.argv[2]))
