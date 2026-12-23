// "Born to bee a designer": Mert's own opening. The bee flies in once, lands in the gap and plays when you touch it.
const ARI=(ana,ilk)=>{
const yer=ana.querySelector('.yer'),ari=ana.querySelector('.ari'),kare=[...ari.querySelectorAll('g>g')];
const harf=[...ana.querySelectorAll('h1 i,h2 i')],sakin=matchMedia('(prefers-reduced-motion: reduce)').matches;
let ucuyor=false,k=0,bek,ucus=0;
const goster=n=>kare.forEach((g,i)=>g.toggleAttribute('hidden',i!==n));
const koy=(x,y,r)=>ari.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`;
// Yol, noktalardan gecen yumusak bir egri. Ari yaklasinca yavaslar, konmadan once bir an asili kalir.
const iz=ana.querySelector('.iz path');
function egri(P){const Q=[P[0],...P,P.at(-1)],o=[];for(let i=1;i<Q.length-2;i++)for(let k=0;k<24;k++){const t=k/24,[a,b,c,d]=Q.slice(i-1,i+3);o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}o.push(P.at(-1));return o}
let izler=[],silinen=0,izRaf=0;
// Iz: arinin arkasinda kalan kesik cizgi. Basi, zamanla geriden silinir.
function izCiz(t,x,y,em){
  while(izler.length>1&&t-izler[0].t>2600){silinen+=Math.hypot(izler[1].x-izler[0].x,izler[1].y-izler[0].y);izler.shift()}
  const g=izler.filter(p=>x===null||Math.hypot(p.x-x,p.y-y)>em*.95||t-p.t>500);
  iz.setAttribute('d',g.length>1?'M'+g.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join('L'):'');iz.style.strokeDashoffset=silinen;
}
function uc(P,sure){
  ucuyor=true;clearTimeout(bek);cancelAnimationFrame(izRaf);izler=[];silinen=0;
  const b=yer.getBoundingClientRect(),m=ana.getBoundingClientRect(),em=b.height/.8,ox=b.left-m.left+b.width/2,oy=b.top-m.top+b.height/2;
  const E=egri(P),L=[0];for(let i=1;i<E.length;i++)L.push(L[i-1]+Math.hypot(E[i][0]-E[i-1][0],E[i][1]-E[i-1][1]));
  const top=L.at(-1),no=++ucus;let gecen=0,once=0,sx=P[0][0],sy=P[0][1],r=0,son=0,yon=-1,i=1;
  requestAnimationFrame(function ad(t){
    if(no!==ucus)return;gecen+=once?Math.min(40,t-once):0;once=t;
    const u=Math.min(1,gecen/sure),e=u<.7?u*1.2:.84+.16*(1-Math.pow(Math.max(0,1-(u-.7)/.3),2.2)),l=e*top,s=t/1000,sal=em*.13*Math.min(1,(top-l)/(em*3));
    while(i<L.length-1&&L[i]<l)i++;const q=(l-L[i-1])/((L[i]-L[i-1])||1);
    const x=E[i-1][0]+(E[i][0]-E[i-1][0])*q+Math.sin(s*8)*sal,y=E[i-1][1]+(E[i][1]-E[i-1][1])*q+(Math.sin(s*12)+.5*Math.sin(s*19))*sal;
    const vx=x-sx,vy=y-sy,hz=Math.hypot(vx,vy)||1,kalan=top-l;
    yon+=((kalan<em*.9?1:Math.max(-1,Math.min(1,-1.5*vx/hz)))-yon)*.14;const yz=Math.abs(yon)<.22?.22*(yon<0?-1:1):yon;
    r+=((kalan<em*.9?0:-28*vy/hz)-r)*.12;sx=x;sy=y;
    ari.style.transform=`translate(${x}px,${y}px) scaleX(${yz}) rotate(${r}deg)`;ari.style.visibility='visible';
    izler.push({x:ox+x,y:oy+y,t});izCiz(t,ox+x,oy+y,em);
    if(t-son>62){son=t;goster(k=(k+1)%3)}
    if(u<1)return requestAnimationFrame(ad);
    koy(0,0,0);goster(0);ucuyor=false;riseUp();zipla(em);dinlen();
    izRaf=requestAnimationFrame(function sil(t){izCiz(t,ox,oy,em);if(izler.length>1)izRaf=requestAnimationFrame(sil);else iz.setAttribute('d','')});
  })}
function zipla(em){const b=yer.getBoundingClientRect(),m=b.left+b.width/2,px=em/14;
  harf.forEach(h=>{const q=h.getBoundingClientRect(),d=Math.hypot(q.left+q.width/2-m,q.top-b.top)/em;if(d<2.6)h.animate([{transform:'none'},{transform:`translateY(${px}px)`},{transform:`translateY(${-px*.6}px)`},{transform:'none'}],{duration:260,delay:d*45,easing:'steps(4,end)'})})}
function dinlen(){bek=setTimeout(()=>{if(mode!=='shelf'||!gorunur())return dinlen();let n=0;const z=setInterval(()=>{if(ucuyor)return clearInterval(z);goster(++n%3);if(n>8){clearInterval(z);goster(0);dinlen()}},70)},4200+Math.random()*3000)}
function olc(){const b=yer.getBoundingClientRect(),m=ana.getBoundingClientRect();return{em:b.height/.8,cx:b.left+b.width/2,cy:ilk?b.top+b.height/2:Math.min(b.top+b.height/2,b.top-m.top+b.height/2+30)}}
// Ilk gelis: sol ust koseden suzulur, viraja girer gibi kucuk bir daire cizer, sonra kivrilip bosluga konar.
function gel(){const{em,cx,cy}=olc(),rx=Math.min(em*1.75,cx*.24),ry=rx*.62,X=-Math.min(cx*.46,em*6.5),Y=-Math.max(cy*.5,em*.95+ry),D=[];
  for(let n=0;n<=9;n++){const a=Math.PI/2-n*Math.PI/4;D.push([X+rx*Math.cos(a),Y+ry*Math.sin(a)])}
  uc([[-cx-em*1.2,-cy-em*.3],[(X-cx)*.55,Y-ry*.25],...D.slice(0,9),[X*.45,Y+ry*.55],[em*.55,Math.min(-em*1.45,Y*.75)],[em*1.25,-em*.95],[em*.6,-em*.3],[0,0]],2900)}
// Uzerine gelince sirayla: bir kere kendi etrafinda doner, bir kere ziplayip takla atar.
let sira=0;
function oyna(){if(ucuyor||sakin)return;ucuyor=true;clearTimeout(bek);const em=yer.getBoundingClientRect().height/.8,t0=performance.now(),takla=sira++%2,sure=takla?950:700;let son=0;
  const yum=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  requestAnimationFrame(function ad(t){const u=Math.min(1,Math.max(0,(t-t0)/sure));let d;
    if(takla){ // comel, zipla, havada takla, kon, hafif yaylan
      const c=u<.16?Math.sin(u/.16*Math.PI)*.16:u>.84?Math.sin((u-.84)/.16*Math.PI)*.12:0,h=Math.min(1,Math.max(0,(u-.12)/.74));
      d=`translate(0,${-4*h*(1-h)*em*1.15+c*em*.4}px) scale(${1+c*.6},${1-c}) rotate(${-360*yum(h)}deg)`;
    }else{const c=Math.cos(2*Math.PI*yum(u));d=`translate(0,${-Math.sin(Math.PI*u)*em*.1}px) scaleX(${Math.abs(c)<.08?.08*(Math.sign(c)||1):c})`}
    ari.style.transform=d;if(t-son>62){son=t;goster(k=(k+1)%3)}
    if(u<1)return requestAnimationFrame(ad);koy(0,0,0);goster(0);ucuyor=false;if(takla)zipla(em);dinlen()})}
// Sayfa gorunur olup boyutu oturana kadar bekle; ucarken boyut degisirse bastan gel.
const gorunur=()=>{const b=yer.getBoundingClientRect();return b.top>0&&b.bottom<innerHeight*.92};
let boy='',otur=0,geldi=false;
function bekle(){const y=innerWidth+'x'+innerHeight;clearTimeout(otur);
  if(document.hidden||innerWidth<200||innerHeight<200)return;if(mode!=='shelf'&&mode!=='load'||!gorunur()){otur=setTimeout(bekle,300);return}
  otur=setTimeout(()=>{if(y===innerWidth+'x'+innerHeight){boy=y;geldi=true;gel()}else bekle()},300)}
if(!sakin){ari.style.visibility='hidden';document.fonts.load('600 40px Px').finally(bekle);
  addEventListener('resize',()=>{if(!geldi)bekle();else if(ucuyor&&boy!==innerWidth+'x'+innerHeight){ucus++;ucuyor=false;geldi=false;ari.style.visibility='hidden';iz.setAttribute('d','');bekle()}});
  document.addEventListener('visibilitychange',()=>!geldi&&bekle());}
yer.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&oyna());yer.addEventListener('click',oyna);
return()=>sakin||bekle();
};
const arilar=[ARI(document.querySelector('#giris'),true)];window.GIRIS=()=>arilar.forEach(a=>a());
// e-mail and phone: a click opens them, the small button copies them
document.querySelectorAll('#iletisim [data-al]').forEach(b=>b.onclick=async()=>{const t=b.dataset.al;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}b.textContent=ok?'Kopyaladım':'Olmadı, elle seç';clearTimeout(b.z);b.z=setTimeout(()=>b.textContent='Kopyala',1800)});
