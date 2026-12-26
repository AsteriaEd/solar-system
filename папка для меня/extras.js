const sc=document.querySelector('#systemCanvas'),sx=sc.getContext('2d');
const systemColors=['#aaa094','#eaa653','#4596db','#d66b42','#d2a17b','#e2c58f','#8dd9dc','#547af1'];
const orbitSizes=[.13,.20,.27,.34,.43,.53,.64,.76];
let hits=[],systemTime=0;
function drawSystem(ms){
const w=sc.clientWidth,h=sc.clientHeight,d=Math.min(devicePixelRatio||1,2);
if(w&&h){
if(sc.width!==Math.round(w*d)||sc.height!==Math.round(h*d)){sc.width=Math.round(w*d);sc.height=Math.round(h*d);}
sx.setTransform(d,0,0,d,0,0);sx.clearRect(0,0,w,h);
const cx=w*.5,cy=h*.47,R=Math.min(w*.59,h*1.12),flat=.42;
function project(r,a){let x=Math.cos(a)*r,y=Math.sin(a)*r;return [cx+x*.97-y*.15,cy+y*flat+x*.10];}
hits=[];
for(let i=0;i<8;i++){
let r=R*orbitSizes[i];sx.strokeStyle='rgba(134,177,232,.23)';sx.lineWidth=1;sx.beginPath();
for(let j=0;j<=120;j++){let [x,y]=project(r,j*Math.PI*2/120);j?sx.lineTo(x,y):sx.moveTo(x,y);}sx.stroke();
}
function ball(x,y,r,color,sun=false){
let g=sx.createRadialGradient(x-r*.35,y-r*.4,r*.06,x,y,r);
g.addColorStop(0,sun?'#fff5b4':'#e2ecff');g.addColorStop(.28,color);g.addColorStop(.78,color);g.addColorStop(1,sun?'#e56b12':'#101a32');
if(sun){sx.shadowColor='#ffad39';sx.shadowBlur=26;}
sx.fillStyle=g;sx.beginPath();sx.arc(x,y,r,0,Math.PI*2);sx.fill();sx.shadowBlur=0;
}
let t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms*.00016;
let objects=[{x:cx,y:cy,r:Math.max(12,R*.05),i:8,z:0}];
for(let i=0;i<8;i++){let a=t*(1.9-i*.17)+i*2.39;let [x,y]=project(R*orbitSizes[i],a);objects.push({x,y,r:Math.max(5,Math.min(15,R*[.012,.018,.019,.014,.035,.03,.024,.024][i])),i,z:Math.sin(a)});}
objects.sort((a,b)=>a.z-b.z);
for(const o of objects){ball(o.x,o.y,o.r,o.i===8?'#ffae32':systemColors[o.i],o.i===8);
if(o.i===5){sx.strokeStyle='#d7bd8c';sx.lineWidth=2;sx.beginPath();sx.ellipse(o.x,o.y,o.r*1.65,o.r*.42,-.22,0,Math.PI*2);sx.stroke();}
hits.push({...o,hit:Math.max(13,o.r+5)});
sx.font='11px Segoe UI, sans-serif';sx.fillStyle='#b9cfe9';sx.textAlign='center';sx.fillText(planets[o.i][0],o.x,o.y-o.r-7);
}
}
requestAnimationFrame(drawSystem);
}
requestAnimationFrame(drawSystem);
const dlg=document.querySelector('#planetDialog');
const dialogRender=renderer(document.querySelector('#dialogPlanet'),true);
let dialogId=2;
function openAtlas(i){
dialogId=i;select(i);
const p=planets[i];
document.querySelector('#dialogType').textContent=p[1];
document.querySelector('#dialogName').textContent=p[0];
document.querySelector('#dialogDescription').textContent=p[3];
document.querySelector('#dialogMoons').textContent=moonInfo[i];
document.querySelector('#dialogFacts').replaceChildren(...p[4].map(f=>{let li=document.createElement('li');li.textContent=f;return li;}));
if(!dlg.open)dlg.showModal();
const visual=dlg.querySelector('.dialog-visual');
visual.classList.remove('zoom-in');void visual.offsetWidth;visual.classList.add('zoom-in');
}
document.querySelector('#closePlanet').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();}});
function animateDialog(ms){if(dlg.open)dialogRender(dialogId,matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms*.00015);requestAnimationFrame(animateDialog);}
requestAnimationFrame(animateDialog);
sc.addEventListener('click',e=>{let b=sc.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let hit=hits.slice().reverse().find(o=>Math.hypot(o.x-x,o.y-y)<o.hit);if(hit)openAtlas(hit.i);});
sc.addEventListener('pointermove',e=>{let b=sc.getBoundingClientRect();sc.style.cursor=hits.some(o=>Math.hypot(o.x-e.clientX+b.left,o.y-e.clientY+b.top)<o.hit)?'pointer':'default';});
const sb=document.querySelector('#systemButtons');
[8,0,1,2,3,4,5,6,7].forEach(i=>{let b=document.createElement('button');b.textContent=planets[i][0];b.onclick=()=>openAtlas(i);sb.append(b);});
document.addEventListener('pointerdown',e=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
let el=document.createElement('span');el.className='click-meteor';el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';let dx=(Math.random()<.5?-1:1)*(110+Math.random()*100),dy=85+Math.random()*65;
el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');
el.style.setProperty('--angle',Math.atan2(dy,dx)*180/Math.PI+'deg');document.body.append(el);el.addEventListener('animationend',()=>el.remove(),{once:true});
});

const mc=document.createElement('canvas');mc.id='satellites';document.querySelector('#visual').append(mc);
const mx=mc.getContext('2d');
const moonsByPlanet=[[],[],['Луна'],['Фобос','Деймос'],['Ио','Европа','Ганимед','Каллисто'],['Титан','Энцелад','Рея'],['Титания','Оберон','Миранда'],['Тритон','Нереида'],[]];
function drawMoons(ms){
let w=mc.clientWidth,h=mc.clientHeight,d=Math.min(devicePixelRatio||1,1.5);
if(w&&h){
if(mc.width!==Math.round(w*d)||mc.height!==Math.round(h*d)){mc.width=Math.round(w*d);mc.height=Math.round(h*d);}
mx.setTransform(d,0,0,d,0,0);mx.clearRect(0,0,w,h);
let list=moonsByPlanet[current],r=Math.min(w,h),cx=w/2,cy=h/2;
let t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms*.00032;
list.forEach((name,i)=>{
let a=t*(1.3-i*.15)+i*2.15+.6,rx=r*(.43+i*.022),ry=rx*.48;
let x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;
// Hide moons behind the visible planetary disk.
if(Math.sin(a)<0&&Math.hypot(x-cx,y-cy)<r*.38)return;
let rad=Math.max(2.4,r*(i===0?.009:.0065));
let g=mx.createRadialGradient(x-rad*.35,y-rad*.4,.1,x,y,rad);
g.addColorStop(0,'#e9e3d6');g.addColorStop(.55,'#a29b90');g.addColorStop(1,'#464654');
mx.fillStyle=g;mx.beginPath();mx.arc(x,y,rad,0,Math.PI*2);mx.fill();
});
}
requestAnimationFrame(drawMoons);
}
requestAnimationFrame(drawMoons);

const twinkle=document.createElement('canvas');twinkle.id='twinkle';twinkle.setAttribute('aria-hidden','true');document.body.prepend(twinkle);
const tx=twinkle.getContext('2d');let sparkles=[];
function buildSparkles(){
const d=Math.min(devicePixelRatio||1,2);twinkle.width=innerWidth*d;twinkle.height=innerHeight*d;tx.setTransform(d,0,0,d,0,0);
let seed=7654;function rnd(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
sparkles=Array.from({length:Math.min(1800,Math.floor(innerWidth*innerHeight/410))},()=>({x:rnd()*innerWidth,y:rnd()*innerHeight,r:.35+Math.pow(rnd(),5)*1.45,phase:rnd()*6.28,speed:.6+rnd()*2.2,hue:rnd()}));
}
function twinkleFrame(ms){
if(!document.hidden){tx.clearRect(0,0,innerWidth,innerHeight);
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,t=reduced?0:ms*.001;
for(const s of sparkles){
let a=.32+.60*(.5+.5*Math.sin(t*s.speed+s.phase));
tx.fillStyle=s.hue<.22?'rgba(181,155,255,'+a+')':'rgba(217,229,255,'+a+')';
tx.beginPath();tx.arc(s.x,s.y,s.r,0,Math.PI*2);tx.fill();
if(s.r>1.55&&a>.70){tx.strokeStyle='rgba(200,192,255,'+(a*.65)+')';tx.lineWidth=.7;tx.beginPath();tx.moveTo(s.x-4,s.y);tx.lineTo(s.x+4,s.y);tx.moveTo(s.x,s.y-4);tx.lineTo(s.x,s.y+4);tx.stroke();}
}}
requestAnimationFrame(twinkleFrame);
}
buildSparkles();addEventListener('resize',buildSparkles);requestAnimationFrame(twinkleFrame);

const dialog=document.querySelector('#planetDialog');
const field=document.createElement('canvas');field.className='dialog-stars';field.setAttribute('aria-hidden','true');dialog.prepend(field);
const fx=field.getContext('2d');
function paintDialogStars(){
let w=dialog.clientWidth,h=dialog.clientHeight;if(!w||!h)return;
let d=Math.min(devicePixelRatio||1,2);field.width=w*d;field.height=h*d;fx.setTransform(d,0,0,d,0,0);
let seed=88412;function rnd(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
fx.fillStyle='#070910';fx.fillRect(0,0,w,h);
for(let i=0;i<110;i++){
let x=rnd()*w,y=h*(.12+.72*x/w)+(rnd()-.5)*h*.38,r=20+rnd()*85;
let g=fx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(91,70,145,.055)');g.addColorStop(1,'rgba(40,40,90,0)');fx.fillStyle=g;fx.fillRect(x-r,y-r,r*2,r*2);
}
for(let i=0;i<Math.min(8500,w*h/75);i++){
let x=rnd()*w,y=rnd()*h,r=.22+Math.pow(rnd(),7)*1.25,alpha=.25+rnd()*.65;
fx.fillStyle=rnd()<.18?'rgba(181,163,255,'+alpha+')':'rgba(221,232,255,'+alpha+')';
fx.beginPath();fx.arc(x,y,r,0,Math.PI*2);fx.fill();
if(r>1.3){fx.shadowColor='#9cbdff';fx.shadowBlur=8;fx.fill();fx.shadowBlur=0;}
}
}
new ResizeObserver(paintDialogStars).observe(dialog);
new MutationObserver(()=>{if(dialog.open)requestAnimationFrame(paintDialogStars);}).observe(dialog,{attributes:true,attributeFilter:['open']});
