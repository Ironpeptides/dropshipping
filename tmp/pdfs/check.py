import importlib.util
for x in ['reportlab','pypdf','pdfplumber','PIL','fitz','cairosvg']:
 print(x, bool(importlib.util.find_spec(x)))
