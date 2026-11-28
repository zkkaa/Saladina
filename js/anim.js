/* ===== ANIMASI (GSAP). Dimuat PALING AKHIR: membungkus render() sekali lagi ===== */
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(window.gsap&&window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
const OVL='.ovl .dlg,.ovl .mdl,.ovl .xdl';

function animIn(){
 const G=window.gsap;if(!G||REDUCE)return;
 ScrollTrigger.getAll().forEach(t=>t.kill());
 const v=document.getElementById('view');
 /* judul dan teks pembuka */
 G.from(v.querySelectorAll('.hero h1,.dh h1,.pt h1,.sfm h1,.thero h1'),{y:36,opacity:0,duration:.9,ease:'power3.out'});
 G.from(v.querySelectorAll('.hero .btn,.dh p,.pt p,.sfm .ds,.bc'),{y:20,opacity:0,duration:.7,delay:.15,stagger:.08,ease:'power2.out'});
 /* panel staf: kartu muncul bergantian */
 G.from(v.querySelectorAll('.sfg4 .sfc,.xg3 .sfc,.pfst,.pft'),{y:24,opacity:0,duration:.6,stagger:.07,ease:'power3.out',clearProps:'transform,opacity'});
 /* grafik batang tumbuh */
 G.from(v.querySelectorAll('.bars i,.lpdy i'),{scaleY:0,transformOrigin:'bottom',duration:.8,stagger:.04,ease:'power3.out',delay:.2});
 /* angka naik (kartu dashboard) */
 v.querySelectorAll('.sfg4 .sfc b').forEach(el=>{const t=el.textContent,n=+t.replace(/\D/g,'');if(!n||n>1e9)return;
  const o={v:0};G.to(o,{v:n,duration:1.1,ease:'power2.out',onUpdate(){const s=Math.round(o.v);el.textContent=/^Rp/.test(t)?'Rp'+s.toLocaleString('id-ID'):String(s)},onComplete(){el.textContent=t}})});
 /* konten yang muncul saat di-scroll */
 const sel='.mk,.kc,.fk,.kb,.pc,.kc2,.it,.stp,.ft>div,.sec-head,.rahasia .tx,.testi .q';
 const items=[...v.querySelectorAll(sel)];
 if(items.length){G.set(items,{opacity:0,y:48});
  ScrollTrigger.batch(items,{start:'top 90%',once:true,
   onEnter:b=>G.to(b,{opacity:1,y:0,duration:.85,stagger:.1,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'})})}
 /* parallax foto hero */
 const hp=v.querySelector('.hero .ph');
 if(hp)G.to(hp,{yPercent:18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 ScrollTrigger.refresh();
}
function animOvl(){
 const G=window.gsap;if(!G||REDUCE)return;
 const d=document.querySelector(OVL);if(!d)return;
 G.from(d.closest('.ovl'),{opacity:0,duration:.25});
 G.from(d,{scale:.9,y:24,opacity:0,duration:.45,ease:'back.out(1.5)',clearProps:'transform,opacity'});
}
const _renderA=render;
render=function(keep){
 const had=!!document.querySelector(OVL);
 _renderA(keep);
 if(!keep)animIn();
 if(!had)animOvl();   /* hanya saat popup BARU muncul, bukan tiap re-render */
};