from pathlib import Path
import base64,re
def read(n):return Path('hra',n).read_text()
h=read('index.html')
h=re.sub('<link [^>]+>','',h)
h=h.replace('<body>', '<style>'+read('font.css')+read('style.css')+'</style><body>')
for n in ['data.js','voice.js','game.js']:h=h.replace(f'<script src="{n}"></script>','<script>'+read(n)+'</script>')
h=h.replace('pony.svg','data:image/svg+xml;base64,'+base64.b64encode(read('pony.svg').encode()).decode()).replace("if('serviceWorker' in navigator","if(false")
Path('Pismenka-2.html').write_text(h+'<!--'+read('OFL.txt')+'-->')
