/* ===== ANIMASI (GSAP + ScrollTrigger + Lenis). Dimuat PALING AKHIR; membungkus render() dan grid() sekali lagi.
   Matikan: buka halaman dengan ?noanim, atau jalankan localStorage.setItem('noanim','1'). Dipatuhi juga prefers-reduced-motion. ===== */
(function(){
const G=window.gsap;
let OFF=matchMedia('(prefers-reduced-motion: reduce)').matches||/noanim/.test(location.search);
try{if(localStorage.getItem('noanim'))OFF=true}catch(e){}
if(OFF||!G||!window.ScrollTrigger)return;
G.registerPlugin(ScrollTrigger);
const $=s=>document.querySelector(s),FINE=matchMedia('(pointer:fine)').matches;

/* ---------- smooth scroll (Lenis) ---------- */
let lenis=null;
if(window.Lenis){
 lenis=new Lenis({duration:1.3,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),wheelMultiplier:.9,touchMultiplier:1.4});
 lenis.on('scroll',ScrollTrigger.update);
 G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}

/* ---------- arah masuk ---------- */
const A={
 L:(n=90)=>({x:-n,opacity:0}),R:(n=90)=>({x:n,opacity:0}),U:(n=60)=>({y:n,opacity:0}),D:(n=50)=>({y:-n,opacity:0}),
 Z:(s=.8)=>({scale:s,opacity:0}),
 LR:(i,n=90)=>i%2?A.R(n):A.L(n),
 T3:i=>[A.L(80),A.U(80),A.R(80)][i%3],
 SPIN:()=>({scale:.5,rotation:-60,opacity:0})};
/* [selektor, fungsi keadaan-awal(i,el), {d:durasi, e:ease, st:stagger, lag:tunda, start, max}] */
const FX=[
 /* pembuka halaman */
 ['.bc',()=>A.L(40),{d:1,lag:.05}],
 ['.dh p,.pt p,.sfm .ds,.thero p,.sfl p.sub',()=>A.U(28),{d:1.1,lag:.45}],
 ['.hd>.sprow,.hd>.dt2',()=>A.R(60),{lag:.3}],
 ['.hero .btn',()=>A.Z(.6),{d:1.2,e:'back.out(1.7)',lag:1}],
 /* beranda */
 ['.sec-head h2',()=>A.L(120),{d:1.5}],
 ['.sec-head p',()=>A.R(120),{d:1.5,lag:.15}],
 ['.car .kc',i=>({scale:.82,rotation:i%2?4:-4,y:70,opacity:0}),{st:.14}],
 ['.arr',()=>A.Z(.4),{lag:.4}],
 ['.dots',()=>A.U(20)],
 ['.rahasia .foto',()=>A.L(170),{d:1.7}],
 ['.rahasia .tx>*',()=>A.R(90),{st:.16,d:1.4}],
 ['.fav .top>div',()=>A.L(110),{d:1.4}],
 ['.fav .top>a',()=>A.R(110),{d:1.4,lag:.15}],
 ['.fk',i=>A.T3(i),{st:.16,d:1.4}],
 ['.testi .arch',()=>A.L(170),{d:1.7}],
 ['.testi .grid>div:last-child>*',()=>A.R(90),{st:.16,d:1.4}],
 ['.av i',()=>A.Z(.2),{st:.12,e:'back.out(2)',d:1}],
 /* daftar menu */
 ['.dh .piring',()=>A.SPIN(),{d:1.8,lag:.3}],
 ['.chip',()=>A.D(24),{st:.07,d:.9}],
 ['.cari',()=>A.R(90),{d:1.2}],
 ['.ban',()=>A.L(130),{d:1.5}],
 ['.ban .ph',()=>({scale:.5,rotation:40,opacity:0}),{d:1.6,lag:.2,e:'back.out(1.4)'}],
 ['.mk',i=>A.T3(i),{st:.14,d:1.3}],
 ['.bantu .bn',()=>({scale:.92,opacity:0,y:40}),{d:1.4}],
 /* detail produk */
 ['.vis .lat',()=>A.Z(.5),{d:1.8}],
 ['.vis .big',()=>({x:-90,rotation:-30,scale:.7,opacity:0}),{d:1.7,lag:.1}],
 ['.vis .sm',()=>({x:-60,y:60,scale:.3,opacity:0}),{d:1.4,lag:.5,e:'back.out(1.8)'}],
 ['.vis .lc',()=>A.R(70),{lag:.7,d:1.2}],
 ['.info>*',()=>A.R(80),{st:.1,d:1.3}],
 ['.rek h2',()=>A.U(40)],
 ['.kb',i=>A.T3(i),{st:.12,d:1.2}],
 /* custom salad */
 ['.cu>div>.stp',()=>A.L(110),{st:.2,d:1.4}],
 ['.sum',()=>A.R(130),{d:1.5,lag:.1}],
 ['.fr',i=>({scale:.5,rotation:i%2?8:-8,opacity:0}),{st:.05,d:1,e:'back.out(1.6)',max:12}],
 /* keranjang, pemesan */
 ['.prog .s',()=>A.D(20),{st:.12,d:1}],
 ['.it',()=>A.L(120),{st:.16,d:1.4}],
 ['.addm',()=>A.U(40)],
 ['.rng',()=>A.R(130),{d:1.5,lag:.1}],
 ['.fcard',()=>A.L(120),{d:1.5}],
 ['.emp',()=>({scale:.9,opacity:0}),{d:1.3}],
 /* konfirmasi */
 ['.cf',()=>({y:90,scale:.92,opacity:0}),{d:1.5}],
 ['.cf .ok',()=>({scale:0,rotation:-200}),{d:1.4,e:'back.out(2)',lag:.45}],
 ['.rcp .rw',()=>A.L(40),{st:.08,d:.9,lag:.3}],
 /* tentang kami */
 ['.thero',()=>({scale:.94,y:50,opacity:0}),{d:1.7}],
 ['.chef',()=>A.L(170),{d:1.7}],
 ['.tg2>div:last-child',()=>A.R(120),{d:1.5}],
 ['.pc',i=>A.LR(i,110),{d:1.5,st:.2}],
 ['.sh2',()=>A.U(40)],
 ['.kn>div:first-child',()=>A.L(110),{d:1.5}],
 ['.kn>.ph',()=>({x:110,scale:.9,opacity:0}),{d:1.7}],
 ['.ft>div',()=>A.Z(.75),{st:.12,d:1.1}],
 ['.lok .hd',()=>A.U(40)],
 ['.map',()=>A.L(130),{d:1.6}],
 ['.kc2',()=>A.R(90),{st:.16,d:1.2}],
 /* footer */
 ['.foot .fcol>div',()=>A.U(40),{st:.12,d:1.2,start:'top 95%'}],
 /* panel staf */
 ['.sfl .card',()=>({y:70,scale:.94,opacity:0}),{d:1.4}],
 ['.sfg4 .sfc',i=>i%2?A.D(40):A.U(40),{st:.1,d:1.1}],
 ['.sfg2>.sfc:first-child',()=>A.L(80),{d:1.3}],
 ['.sfg2>.sfc:last-child',()=>A.R(80),{d:1.3,lag:.1}],
 ['.sfm>.sfc',()=>A.U(40),{d:1.2}],
 ['.xg3 .sfc',i=>A.T3(i),{st:.12,d:1.2}],
 ['.spc,.lpf,.tabs',()=>A.D(30),{d:1.1,lag:.2}],
 ['.spt .r:not(.h),.prt .r:not(.h),.xt .r:not(.h),.lpt .r:not(.h),.sft tbody tr',()=>A.L(36),{st:.05,d:.9,e:'power3.out',max:12}],
 ['.spd',()=>A.R(70),{d:1.3,lag:.1}],
 ['.bhk',()=>A.Z(.7),{st:.04,d:.9}],
 ['.bhz',()=>A.R(60),{st:.1,d:1}],
 ['.pnote',()=>A.U(24)],
 ['.lpc>.sfc:first-child',()=>A.L(80),{d:1.3}],
 ['.lpc>.sfc:last-child',()=>A.R(80),{d:1.3,lag:.1}],
 ['.pfh',()=>({scale:.96,y:36,opacity:0}),{d:1.4}],
 ['.pfst',()=>A.U(40),{st:.1,d:1.1}],
 ['.pfk',i=>A.LR(i,80),{st:.15,d:1.3}],
 ['.pft',()=>A.Z(.8),{st:.08,d:1}],
 ['.pfx',()=>A.U(40)],
 ['.tform',()=>A.L(90),{d:1.4}],
 ['.tsum',()=>A.R(90),{d:1.4,lag:.1}],
 ['.bars i,.lpdy i',()=>({scaleY:0,transformOrigin:'50% 100%'}),{st:.05,d:1.1,lag:.2}]
];
const REST={x:0,y:0,rotation:0,scale:1,scaleX:1,scaleY:1};
const OP=new WeakMap();let T0=0,FL=[];

/* pecah judul per kata (BR dan elemen anak dipertahankan) */
function splitWords(el){
 if(el.dataset.sp)return[];el.dataset.sp='1';const out=[];
 const walk=n=>[...n.childNodes].forEach(c=>{
  if(c.nodeType===3){const f=document.createDocumentFragment();
   c.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;
    if(/^\s+$/.test(p))f.appendChild(document.createTextNode(' '));
    else{const w=document.createElement('span'),i=document.createElement('span');w.className='sw';i.textContent=p;w.appendChild(i);f.appendChild(w);out.push(i)}});
   c.replaceWith(f)}
  else if(c.nodeType===1&&c.tagName!=='BR')walk(c)});
 walk(el);return out}

/* sembunyikan elemen sekarang (sebelum dicat), munculkan saat di-scroll. Elemen di layar pertama langsung jalan. */
function reveal(v,base){
 const all=[];
 FX.forEach(([sel,fn,o={}])=>{
  const els=[...v.querySelectorAll(sel)];if(!els.length)return;
  const keys=new Set();
  els.forEach((el,i)=>{const f=fn(i,el);Object.keys(f).forEach(k=>keys.add(k));OP.set(el,+getComputedStyle(el).opacity);G.set(el,f);all.push(el)});
  const to={duration:o.d||1.25,ease:o.e||'expo.out',stagger:o.st==null?.12:o.st,overwrite:'auto',clearProps:'transform'};
  keys.forEach(k=>{if(k==='opacity')to.opacity=(i,el)=>OP.get(el);else if(k in REST)to[k]=REST[k]});
  ScrollTrigger.batch(els,{start:o.start||'top 88%',once:true,interval:.12,batchMax:o.max||8,
   onEnter:b=>{const first=performance.now()-T0<900;G.to(b,{...to,delay:(o.lag||0)+(first?base:0)})}})});
 return all}

function counters(v,base){
 v.querySelectorAll('.sfg4 .sfc b,.pfst b,.xc b').forEach(el=>{
  if(el.children.length)return;const t=el.textContent.trim();
  if(!/^(Rp)?[\d.]+$/.test(t))return;const n=+t.replace(/\D/g,'');if(!n||n>1e9)return;
  const rp=/^Rp/.test(t),o={v:0},fmt=s=>rp?'Rp'+s.toLocaleString('id-ID'):String(s);
  el.textContent=fmt(0);
  G.to(o,{v:n,duration:1.8,delay:base+.35,ease:'power3.out',onUpdate(){el.textContent=fmt(Math.round(o.v))},onComplete(){el.textContent=t}})})}

/* hero: ken burns, parallax, buah melayang yang mengikuti mouse */
function heroFx(v,base){
 const hero=v.querySelector('.hero');if(!hero)return;
 const hp=hero.querySelector('.ph'),hin=hero.querySelector('.hin');
 G.fromTo(hp,{scale:1.2},{scale:1,duration:2.8,ease:'power2.out'});
 G.to(hp,{yPercent:10,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:.6}});
 if(hin)G.to(hin,{yPercent:-12,opacity:.15,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
 const F=[['🍓',7,22,70,26,3.4],['🍊',86,18,84,34,4.2],['🥝',14,64,64,30,3.8],['🍍',80,58,88,22,4.6],['🍇',44,12,56,18,3.1],['🍉',60,68,60,28,4.0]];
 const box=document.createElement('div');
 box.innerHTML=F.map(f=>`<div class="fl" style="left:${f[1]}%;top:${f[2]}%;font-size:${f[3]}px"><span>${f[0]}</span></div>`).join('');
 const els=[...box.children];els.forEach(e=>hero.insertBefore(e,hin||null));
 G.from(els,{scale:0,opacity:0,duration:1.4,ease:'back.out(2)',delay:base+.9,stagger:.13});
  els.forEach((e,i)=>FL.push(G.to(e.firstChild,{y:-16,rotation:i%2?9:-9,duration:F[i][5],ease:'sine.inOut',yoyo:true,repeat:-1,delay:i*.3})));
}

function animIn(base){
 T0=performance.now();
 ScrollTrigger.getAll().forEach(t=>t.kill());FL.forEach(t=>t.kill());FL=[];
 const v=$('#view');let all=[];
 try{
  v.querySelectorAll('.hero h1,.dh h1,.thero h1,.pt h1,.sfm h1,.sfl h1').forEach(h=>{
   const w=splitWords(h);
   if(w.length)G.from(w,{yPercent:118,rotation:4,duration:1.4,ease:'expo.out',stagger:.07,delay:base+(h.closest('.hero')?.15:0)})});
  all=reveal(v,base);counters(v,base);heroFx(v,base);
  v.querySelectorAll('.rahasia .bulat,.kn>.ph,.chef .ph').forEach(el=>G.fromTo(el,{yPercent:6},{yPercent:-8,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:.8}}));
  ScrollTrigger.refresh();
 }catch(e){console.error('animasi gagal, konten ditampilkan apa adanya:',e);
  all.forEach(el=>G.set(el,{clearProps:'transform,opacity'}))}
}

/* popup + dropdown baru */
const OVL='.ovl .dlg,.ovl .mdl,.ovl .xdl';
function animOvl(){const d=$(OVL);if(!d)return;
 G.from(d.closest('.ovl'),{opacity:0,duration:.35});
 G.from(d,{scale:.88,y:34,opacity:0,duration:.7,ease:'back.out(1.4)',clearProps:'transform,opacity'})}
function animDd(){const m=$('.ddm');if(!m)return;
 G.from(m,{opacity:0,y:12,scaleY:.88,transformOrigin:'50% 100%',duration:.45,ease:'power3.out',clearProps:'transform,opacity'})}
const post=()=>document.querySelectorAll('.ovl,.mdl,.lpsc,.lpg2,.lpv').forEach(e=>e.setAttribute('data-lenis-prevent',''));

/* ---------- tirai transisi halaman ---------- */
const curt=document.createElement('div');curt.id='curt';
curt.innerHTML=`<div class="bd"></div><div class="ct"><i>${ic('leaf',34)}</i><span>Saladina</span></div>`;
document.body.appendChild(curt);
const ct=curt.querySelector('.ct'),OFFY=()=>innerHeight+130;
G.set(curt,{y:OFFY()});
const seg=h=>((h||'#beranda').replace(/^#/,'')||'beranda').split('/');
function needCurtain(a,b){
 if(a===b)return false;const[x,xa]=seg(a),[y,ya]=seg(b);
 if(x===y&&(x==='staf'||x==='tentang'))return x==='staf'&&(xa==='login'||ya==='login');
 return true}

/* ---------- navbar: indikator meluncur, masuk bertahap, bayangan saat scroll, lencana membal ---------- */
const nvi=document.createElement('i');nvi.id='nvi';$('#links').appendChild(nvi);G.set(nvi,{opacity:0});
let nviOn=false,sbY=null,lastB=badgeN();
function moveNav(anim){
 const a=$('#links a.on');
 if(!a||document.body.classList.contains('insf')){G.to(nvi,{opacity:0,duration:.3});nviOn=false;return}
 const x=a.offsetLeft+a.offsetWidth/2-9;
 if(!nviOn){G.set(nvi,{x});G.to(nvi,{opacity:1,duration:.6});nviOn=true}
 else G.to(nvi,{x,opacity:1,duration:anim?.9:0,ease:'expo.out',overwrite:'auto'})}
G.from('.nav .logo',{x:-30,opacity:0,duration:1.3,ease:'expo.out',clearProps:'transform,opacity'});
G.from('#links a',{y:-16,opacity:0,duration:1.1,stagger:.1,ease:'expo.out',delay:.15,clearProps:'transform,opacity'});
G.from('.nav .aksi>*',{y:-16,opacity:0,duration:1.1,stagger:.1,ease:'expo.out',delay:.3,clearProps:'transform,opacity'});
addEventListener('scroll',()=>$('.nav').classList.toggle('sc',scrollY>10),{passive:true});
addEventListener('resize',()=>moveNav(false));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>moveNav(false));
const _ub=window.updBadge;
window.updBadge=function(){_ub();const n=badgeN();
 if(n>lastB){const b=$('#bd');if(b)G.fromTo(b,{scale:0},{scale:1,duration:1,ease:'elastic.out(1,.45)',clearProps:'transform'});
  G.fromTo('#bag',{scale:1},{scale:1.18,duration:.18,yoyo:true,repeat:1,ease:'power2.out',clearProps:'transform'})}
 lastB=n};

/* ---------- sidebar staf: kotak aktif meluncur ---------- */
function sidebarFx(entering){
 const mn=$('.sfs .mn');if(!mn)return;
 const on=mn.querySelector('.mi2.on'),p=document.createElement('i');p.id='sbp';mn.insertBefore(p,mn.firstChild);mn.classList.add('hp');
 if(!on){G.set(p,{opacity:0,y:sbY==null?0:sbY,height:44});return}
 const y=on.offsetTop;G.set(p,{height:on.offsetHeight,opacity:1});
 if(sbY==null||entering)G.fromTo(p,{y:y-16,opacity:0},{y,opacity:1,duration:.9,ease:'expo.out'});
 else G.fromTo(p,{y:sbY},{y,duration:.9,ease:'expo.out'});
 sbY=y;
 if(entering)G.from(mn.querySelectorAll('.mi2'),{x:-36,opacity:0,duration:1.1,stagger:.08,delay:.2,ease:'expo.out',clearProps:'transform,opacity'})}

const _renderA=render;
let cur=null,trans=false,pend=false;
function doRender(keep,base){
 const had=!!$(OVL),hadDd=!!$('.ddm'),prev=cur;
 cur=location.hash||'#beranda';
 _renderA(keep);
 if(lenis)lenis.scrollTo(scrollY,{immediate:true,force:true});
 post();
 if(!keep)animIn(base);
 const ps=prev?seg(prev):[];
 sidebarFx(!keep&&!(ps[0]==='staf'&&ps[1]!=='login'));
 moveNav(!keep);
 if(!had)animOvl();
 if(!hadDd)animDd()}
render=function(keep){
 if(trans){if(!keep)pend=true;return}
 const nx=location.hash||'#beranda';
 if(keep){doRender(true,0);return}
 if(cur===null){doRender(false,.15);return}
 if(!needCurtain(cur,nx)){doRender(false,.15);return}
 trans=true;pend=false;
 const end=()=>{G.set(curt,{y:OFFY()});curt.classList.remove('on');trans=false;if(pend){pend=false;doRender(false,.1)}};
 const safety=setTimeout(()=>{if(trans)end()},5000);
 G.timeline({onComplete(){clearTimeout(safety);end()}})
  .add(()=>{G.set(curt,{y:OFFY()});curt.classList.add('on')})
  .to(curt,{y:0,duration:.6,ease:'power3.inOut'})
  .fromTo(ct,{opacity:0,y:20},{opacity:1,y:0,duration:.45,ease:'power2.out'},'<.2')
  .add(()=>{try{doRender(false,.5)}catch(e){console.error(e)}})
  .to(ct,{opacity:0,duration:.3},'+=.05')
  .to(curt,{y:()=>-OFFY(),duration:.85,ease:'power3.inOut'},'<.1')}

/* filter/cari menu: kartu muncul lagi dengan halus */
if(typeof grid==='function'){const _g=grid;
 grid=function(){_g();const m=document.querySelectorAll('#grid .mk,#grid .kosong');
  if(m.length)G.from(m,{opacity:0,y:36,scale:.94,duration:.8,stagger:.09,ease:'expo.out',clearProps:'transform'})}}
  
addEventListener('load',()=>ScrollTrigger.refresh());
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>ScrollTrigger.refresh());
render();
})();
