from pathlib import Path
p=Path('tmp/pdfs/build_docs.py')
s=p.read_text(encoding='utf-8')
s=s.replace("['Payments','POST /api/order/create-payment-intent; POST /api/order/create-nexapay-session; POST /api/order/create-crypto-invoice; POST /api/order/manual-payment; POST /api/order/credits-payment; PATCH /api/order/approve-order'", "['Payments','POST /api/order/create-payment-intent; POST /api/order/create-nexapay-session; POST /api/order/create-crypto-invoice; POST /api/order/manual-payment; POST /api/order/credits-payment; POST /api/payblis/checkout; PATCH /api/order/approve-order'")
s=s.replace("'GET,POST /api/coupons; methods in /api/coupons/[id] route'", "'GET,POST /api/coupons; GET,PATCH,DELETE /api/coupons/[id]'")
p.write_text(s,encoding='utf-8')
