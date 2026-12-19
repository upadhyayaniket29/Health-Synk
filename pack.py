import re,glob,json,base64
read=lambda p:open(p).read()
s=read('dist/index.html')
js=read(glob.glob('dist/assets/*.js')[0])
for f in ['apple.png','temple.webp','whoop.webp']:
 js=js.replace('./'+f,'data:image/'+f.split('.')[-1]+';base64,'+base64.b64encode(open('public/'+f,'rb').read()).decode())
for f in ['links.txt','body.json']:
 js=js.replace('fetch("./'+f+'")','Promise.resolve(new Response('+json.dumps(read('public/'+f))+'))')
s=re.sub('<script type="module".*?</script>','',s)
s=re.sub('<link rel="stylesheet".*?>',lambda m:'<style>'+read(glob.glob('dist/assets/*.css')[0])+'</style>',s)
s=s.replace('</body>','<script type="module">'+js.replace('</script','<\\/script')+'</script></body>')
open('Health-Synk.html','w').write(s+'<!--'+read('public/licenses.txt')+'-->')
