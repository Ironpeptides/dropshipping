from pathlib import Path
from PIL import Image,ImageDraw
for prefix in ['investor','cto']:
 files=sorted(Path('tmp/pdfs/render').glob(prefix+'-*.png'))
 imgs=[]
 for n,f in enumerate(files,1):
  im=Image.open(f).convert('RGB');im.thumbnail((306,396)); tile=Image.new('RGB',(326,426),'#e6ebf0');tile.paste(im,((326-im.width)//2,8));ImageDraw.Draw(tile).text((12,405),f'Page {n}',fill='#132238');imgs.append(tile)
 cols=3;sheet=Image.new('RGB',(cols*326,((len(imgs)+cols-1)//cols)*426),'#cbd5df')
 for i,im in enumerate(imgs):sheet.paste(im,((i%cols)*326,(i//cols)*426))
 out=Path('tmp/pdfs')/(prefix+'_contact.png');sheet.save(out);print(prefix,len(files),out.resolve())
