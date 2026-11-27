import re,hashlib
h=open('app.html',encoding='utf-8',newline='').read()
idx=open('saladina/index.html',encoding='utf-8',newline='').read()
S=''.join(re.findall(r'<style>(.*?)</style>',h,re.S)); J=''.join(re.findall(r'<script>(.*?)</script>',h,re.S))
css=re.findall(r'<link rel="stylesheet" href="(css/[^"]+)">',idx); js=re.findall(r'<script src="([^"]+)">',idx)
rd=lambda p:open('saladina/'+p,encoding='utf-8',newline='').read()
C2=''.join(map(rd,css)); J2=''.join(map(rd,js))
print('CSS identik:',C2==S,len(S),len(C2),hashlib.sha256(S.encode()).hexdigest()[:12],hashlib.sha256(C2.encode()).hexdigest()[:12])
print('JS  identik:',J2==J,len(J),len(J2),hashlib.sha256(J.encode()).hexdigest()[:12],hashlib.sha256(J2.encode()).hexdigest()[:12])
# blok per blok untuk JS: 8 blok asli vs kelompok file
blocks=re.findall(r'<script>(.*?)</script>',h,re.S)
print('jumlah script src',len(js),'| tag inline tersisa di index:',len(re.findall(r'<script>|<style>',idx)))
