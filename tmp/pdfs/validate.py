from pypdf import PdfReader
from pathlib import Path
for f in sorted(Path('output/pdf').glob('*.pdf')):
 r=PdfReader(str(f)); text='\n'.join(p.extract_text() or '' for p in r.pages)
 print(f.name,'pages=',len(r.pages),'bytes=',f.stat().st_size,'chars=',len(text),'replacement=',text.count('\ufffd'),'empty_pages=',sum(not (p.extract_text() or '').strip() for p in r.pages))
 for needle in (['US$48,000','50%','Haelolabs'] if 'investor' in f.name else ['/api/payblis/checkout','/api/coupons/[id]','Overall design','4.5']): print(' ',needle,needle in text)
