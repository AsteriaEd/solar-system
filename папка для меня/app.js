const planets=[
['Меркурий','Каменистая планета','#a49a8d','Самая близкая к Солнцу планета. Её тёмная каменистая поверхность покрыта кратерами.', ['Солнечные сутки длятся около 176 земных суток.','На полюсах есть водяной лёд в постоянно затенённых кратерах.']],
['Венера','Каменистая планета','#e4ac65','Планета с плотной атмосферой из углекислого газа и облаками серной кислоты.', ['Это самая горячая планета системы.','Венера вращается в противоположную сторону относительно большинства планет.']],
['Земля','Каменистая планета','#398ccc','Наш дом — голубая планета с океанами, облаками и разнообразной жизнью.', ['Океаны покрывают около 71% поверхности.','Земля — единственная планета, где пока обнаружена жизнь.']],
['Марс','Каменистая планета','#c46441','Холодный красный мир с пустынями, вулканами и следами древних рек.', ['Вулкан Олимп — крупнейший известный вулкан Солнечной системы.','У Марса два маленьких спутника — Фобос и Деймос.']],
['Юпитер','Газовый гигант','#c39170','Крупнейшая планета Солнечной системы, окружённая полосами бурных облаков.', ['Большое красное пятно — гигантский атмосферный вихрь.','Один оборот вокруг оси занимает примерно 10 часов.']],
['Сатурн','Газовый гигант','#d8bc86','Газовый гигант, знаменитый своей яркой системой колец из льда и камня.', ['Средняя плотность Сатурна меньше плотности воды.','Его спутник Титан имеет плотную атмосферу.']],
['Уран','Ледяной гигант','#83d2d6','Холодный голубовато-зелёный гигант с метаном в атмосфере и тонкими кольцами.', ['Ось вращения наклонена почти на 98°.','Один год на Уране длится около 84 земных лет.']],
['Нептун','Ледяной гигант','#426cdc','Далёкий синий гигант с мощными ветрами и бурной атмосферой.', ['Скорость ветра может превышать 2 000 км/ч.','Нептун был открыт с помощью математических предсказаний.']],
['Солнце','Звезда','#ffb43c','Звезда в центре Солнечной системы. Её свет и тепло поддерживают жизнь на Земле.', ['В Солнце сосредоточено около 99,8% массы системы.','Энергия возникает при термоядерном синтезе в ядре.']]
];
const clamp=(v)=>Math.max(0,Math.min(1,v));
function makeTexture(id){
const W=1536,H=768,data=new Uint8ClampedArray(W*H*3);
let seed=123+id*57;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const grids=[8,16,32,64,128].map(n=>({n,a:Float32Array.from({length:n*n},random)}));
function noise(x,y,g){const n=g.n;let X=x*n,Y=y*n,ix=Math.floor(X),iy=Math.floor(Y),u=X-ix,v=Y-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);const at=(a,b)=>g.a[((b%n+n)%n)*n+(a%n+n)%n];return (at(ix,iy)*(1-u)+at(ix+1,iy)*u)*(1-v)+(at(ix,iy+1)*(1-u)+at(ix+1,iy+1)*u)*v;}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
let u=x/W,v=y/H,n=0,w=.52;for(const g of grids){n+=noise(u,v*.7,g)*w;w*=.49;}
let c;const band=Math.sin(v*110+n*7)*.14+Math.sin(v*240+n*6)*.05;
const warp=noise(u*2,v*2,grids[1])-.5;
const detail=noise(u*4,v*4,grids[3])-.5;
if(id===8){
let cell=noise(u*9,v*9,grids[4]),hot=clamp(.48+(n-.5)*1.5+detail*.45+(cell-.5)*.35);
c=[230+25*hot,72+170*hot,8+95*hot];
}
if(id===0){let s=.23+n*1.25+detail*.10;c=[165*s,153*s,139*s];}
if(id===1){let flow=v*49+warp*12+n*9;let s=clamp(.48+.24*Math.sin(flow)+.13*Math.sin(flow*2.7)+detail*.22);c=[137+112*s,58+125*s,13+45*s];}
if(id===2){let land=n+.11*Math.cos(v*17)+detail*.06;
let coast=clamp((land-.535)*65);
let sea=[9+n*16,42+n*39,84+n*62],ground=[64+n*55+detail*35,81+n*52,37+n*37];
c=sea.map((k,i)=>k*(1-coast)+ground[i]*coast);
let swirl=noise(u*5+warp*.10,v*5+warp*.08,grids[2]);
let cloud=clamp((swirl*.32+n*.68+detail*.14-.55)*8);
c=c.map(k=>k*(1-cloud)+238*cloud);if(v<.05||v>.95)c=[215,231,236];}
if(id===3){let s=.30+n*1.3+detail*.17;c=[198*s,88*s,49*s];if(v<.035||v>.965)c=[221,201,180];}
if(id===4||id===5){
let flow=v*(id===4?115:140)+warp*(id===4?11:3)+n*5+detail*(id===4?1.8:.35);
let s=clamp(.49+.23*Math.sin(flow)+.12*Math.sin(flow*2.13)+.09*Math.sin(flow*4.2)+(n-.5)*.9+detail*.22);
c=id===4?[137+111*s,75+139*s,43+143*s]:[157+88*s,122+104*s,76+110*s];
if(id===4){let dx=Math.min(Math.abs(u-.68),1-Math.abs(u-.68));let spot=dx*dx/.0015+(v-.60)**2/.0005;
if(spot<1){let sw=.5+.3*Math.sin(spot*17+detail*3);c=[169+65*sw,73+45*sw,39+30*sw];}}
}
if(id===6){let s=.9+n*.15+Math.sin(v*60+warp*3)*.018;c=[106*s,196*s,199*s];}
if(id===7){let flow=v*78+warp*6+n*4;let s=.79+n*.25+.09*Math.sin(flow)+detail*.12;c=[40*s,91*s,208*s];
let dx=Math.min(Math.abs(u-.32),1-Math.abs(u-.32));if(dx*dx/.002+(v-.57)**2/.0007<1)c=c.map(k=>k*.62);}
let grain=(random()-.5)*(id===0||id===3?15:id===8?19:5);
let k=(y*W+x)*3;data[k]=c[0]+grain;data[k+1]=c[1]+grain;data[k+2]=c[2]+grain;
}
if(id===0||id===3){
for(let m=0;m<(id===0?2800:650);m++){
let cx=random()*W,cy=(.08+.84*random())*H,rad=1+Math.pow(random(),3.4)*28;
for(let dy=-Math.ceil(rad);dy<=rad;dy++)for(let dx=-Math.ceil(rad);dx<=rad;dx++){
let r=Math.sqrt(dx*dx+dy*dy)/rad;if(r>1)continue;
let y=Math.round(cy+dy);if(y<0||y>=H)continue;
let x=(Math.round(cx+dx)+W)%W,k=(y*W+x)*3;
let rim=Math.exp(-Math.pow((r-.82)*13,2)),shade=1-.25*(1-r)+rim*(.18-.48*dy/rad+.18*dx/rad);
for(let ch=0;ch<3;ch++)data[k+ch]*=shade;
}
}
}
if(id===0||id===3){
for(let m=0;m<35;m++){
let cx=random()*W,cy=(.12+.76*random())*H,reach=12+random()*54;
for(let ray=0;ray<34;ray++){
let a=random()*Math.PI*2,len=reach*(.25+.75*random());
for(let j=2;j<len;j++){
let x=(Math.round(cx+Math.cos(a)*j)+W)%W,y=Math.round(cy+Math.sin(a)*j);
if(y<0||y>=H)continue;let k=(y*W+x)*3,boost=1+.22*(1-j/len);
for(let ch=0;ch<3;ch++)data[k+ch]*=boost;
}
}
}
}
return finishTexture(data,W,H);
}
function finishTexture(data,W,H){
// Estimate local surface slopes from the texture for directional relief lighting.
const slopes=new Int8Array(W*H*2);
function lum(x,y){let k=(Math.max(0,Math.min(H-1,y))*W+(x+W)%W)*3;return (data[k]*.25+data[k+1]*.6+data[k+2]*.15);}
for(let y=1;y<H-1;y++)for(let x=0;x<W;x++){
let k=(y*W+x)*2;
slopes[k]=Math.max(-110,Math.min(110,(lum(x-1,y)-lum(x+1,y))*2));
slopes[k+1]=Math.max(-110,Math.min(110,(lum(x,y-1)-lum(x,y+1))*2));
}
return {W,H,data,slopes};
}
const textures=[];
const photoState={};
function loadPhoto(id){
if(photoState[id])return;
photoState[id]='loading';
const image=new Image();
image.onload=()=>{
const finish=()=>{
try{
const W=2048,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;
const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,W,H);
const rgba=ctx.getImageData(0,0,W,H).data,rgb=new Uint8ClampedArray(W*H*3);
let cloudPixels=null;
if(image._clouds){ctx.clearRect(0,0,W,H);ctx.drawImage(image._clouds,0,0,W,H);cloudPixels=ctx.getImageData(0,0,W,H).data;}
for(let i=0,j=0;i<rgba.length;i+=4){let cloud=cloudPixels?Math.min(.94,Math.max(0,(cloudPixels[i]/255-.12)*1.15)):0;
for(let ch=0;ch<3;ch++)rgb[j++]=rgba[i+ch]*(1-cloud)+240*cloud;}
textures[id]=finishTexture(rgb,W,H);photoState[id]='ready';
}catch(e){textures[id]=makeTexture(id);photoState[id]='fallback';}
};
if(id===2){
const clouds=new Image();
clouds.onload=()=>{image._clouds=clouds;finish();};
clouds.onerror=finish;clouds.src=photoMaps[9];
}else finish();
};
image.onerror=()=>{textures[id]=makeTexture(id);photoState[id]='fallback';};
image.src=photoMaps[id];
}
function renderer(canvas, detailView=false){
const ctx=canvas.getContext('2d');const off=document.createElement('canvas'),oc=off.getContext('2d');let size=0,points=[],im;
return (id,t)=>{
const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
const d=Math.min(devicePixelRatio||1,1.5);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}
const S=Math.min(detailView?900:600,Math.round(Math.min(w,h)*d*(detailView?.98:.78)));if(S!==size){size=S;off.width=off.height=S;im=oc.createImageData(S,S);points=[];for(let y=0;y<S;y++)for(let x=0;x<S;x++){let nx=(x+.5-S/2)/(S/2-1),ny=(y+.5-S/2)/(S/2-1),r=nx*nx+ny*ny;if(r>1)continue;let z=Math.sqrt(1-r),lon=Math.atan2(nx,z)/(Math.PI*2),lat=Math.acos(-ny)/Math.PI;let diffuse=Math.max(0,(-.55*nx-.3*ny+.85*z)/1.06);let light=.055+.96*Math.pow(diffuse,.85)+.09*Math.pow(Math.max(0,(-.32*nx-.18*ny+.93*z)),24);points.push([4*(y*S+x),lon,Math.min(1023,Math.floor(lat*1024)),light,Math.min(1,(1-r)*S/2),Math.pow(1-z,3)*Math.max(0,(-.55*nx-.3*ny+.6)),
(-.55*z-.85*nx),(-.3+ny*.85/Math.max(.15,z))]);}}
if(!textures[id]){loadPhoto(id);return;}const {data:tex,slopes,W,H}=textures[id],buf=im.data;const shift=t/(Math.PI*2);
for(const [k,lon,ty,light,alpha,limb,tx,tyLight] of points){let u=((lon+shift+.5)%1+1)%1, j=(Math.min(H-1,Math.floor(ty*H/1024))*W+Math.floor(u*W))*3;let si=j/3*2;
let relief=(slopes[si]*tx+slopes[si+1]*tyLight)/127;
let strength=id===0||id===3?.85:id===8?.32:.35;
let lit=id===8?.75+light*.4:Math.max(.025,light+relief*strength*Math.min(1,light*2.5));buf[k]=tex[j]*lit;buf[k+1]=tex[j+1]*lit;buf[k+2]=tex[j+2]*lit+((id===2||id===4||id===6||id===7)?42*limb:0);buf[k+3]=255*alpha;}
oc.putImageData(im,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);let cx=canvas.width/2,cy=canvas.height/2,diam=Math.min(canvas.width,canvas.height)*(id===5?.57:id===6?.48:detailView?.94:.76);
function rings(front){
if(id!==5&&id!==6)return;
ctx.save();ctx.translate(cx,cy);ctx.rotate(id===6?1.32:-.22);
ctx.beginPath();ctx.rect(-diam*2,front?0:-diam,diam*4,diam);ctx.clip();
for(let n=0;n<(id===6?12:180);n++){
let r=diam*(id===6?.59+n*.027:.65+n*.00185),gap=id===5&&(Math.abs(n-104)<5||Math.abs(n-147)<2);
if(gap)continue;
let brightness=.5+.24*Math.sin(n*2.7)+.17*Math.sin(n*.47);
ctx.strokeStyle='rgba('+Math.round(165+65*brightness)+','+Math.round(142+60*brightness)+','+Math.round(102+53*brightness)+','+(id===6?.42:.65)+')';
ctx.lineWidth=diam*(id===6?.0018:.0024);ctx.beginPath();ctx.ellipse(0,0,r,r*.27,0,0,Math.PI*2);ctx.stroke();
}
ctx.restore();
}
rings(false);
if(id===2||id===4||id===6||id===7){
const glow=ctx.createRadialGradient(cx,cy,diam*.48,cx,cy,diam*.53);
glow.addColorStop(0,'rgba(87,155,255,0)');glow.addColorStop(.4,'rgba(87,155,255,.28)');glow.addColorStop(1,'rgba(87,155,255,0)');
ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,diam*.53,0,Math.PI*2);ctx.fill();
}
ctx.drawImage(off,cx-diam/2,cy-diam/2,diam,diam);
rings(true);
};
}
const canv=[document.querySelector('#planetA'),document.querySelector('#planetB')];let renders=[];try{renders=canv.map(renderer);}catch(e){console.error(e);}
let slots=[2,2],active=0,current=2,auto=false,interval,detailTimer;
const $=s=>document.querySelector(s);
function details(){const p=planets[current];$('#index').textContent=String(current+1).padStart(2,'0')+' / 09';$('#type').textContent=p[1];$('#name').textContent=p[0];$('#description').textContent=p[3];$('#facts').replaceChildren(...p[4].map(f=>{let li=document.createElement('li');li.textContent=f;return li;}));$('#moons').textContent=moonInfo[current];$('#coordinates').textContent='ОБЪЕКТ '+String(current+1).padStart(2,'0');document.querySelectorAll('nav button').forEach((b,i)=>{b.classList.toggle('active',i===current);b.setAttribute('aria-pressed',String(i===current));});}
function select(n){n=(n+9)%9;if(n===current)return;current=n;active=1-active;slots[active]=n;canv[active].style.opacity=1;canv[1-active].style.opacity=0;$('#details').classList.add('fading');clearTimeout(detailTimer);detailTimer=setTimeout(()=>{details();$('#details').classList.remove('fading');},250);}
planets.forEach((p,i)=>{const b=document.createElement('button');const dot=document.createElement('span');dot.className='dot';dot.style.background=p[2];b.append(dot,document.createTextNode(p[0]));b.onclick=()=>select(i);$('#nav').append(b);});
$('#prev').onclick=()=>select(current-1);$('#next').onclick=()=>select(current+1);$('#play').onclick=()=>{auto=!auto;$('#play').textContent=auto?'Ⅱ Пауза':'▶ Автополет';$('#play').setAttribute('aria-pressed',String(auto));clearInterval(interval);if(auto)interval=setInterval(()=>select(current+1),6500);};
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')select(current+1);if(e.key==='ArrowLeft')select(current-1);});
const moonInfo=["Нет естественных спутников.","Нет естественных спутников.","Луна","Фобос, Деймос","Ио, Европа, Ганимед, Каллисто и множество других","Титан, Энцелад, Рея, Япет и множество других","Титания, Оберон, Ариэль, Умбриэль, Миранда и другие","Тритон, Нереида, Протей и другие","У Солнца нет естественных спутников в планетном смысле."];
details();canv[0].style.opacity=1;
let last=0;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ms){if(ms-last>40){const t=reduce?0:ms*.00015;renders.forEach((r,j)=>r&&r(slots[j],t*(slots[j]===1?-1:1)+slots[j]*.7));last=ms;}requestAnimationFrame(frame);}requestAnimationFrame(frame);
const star=$('#stars'),ctx=star.getContext('2d');
function stars(){const d=Math.min(devicePixelRatio,2);star.width=innerWidth*d;star.height=innerHeight*d;ctx.scale(d,d);let seed=831;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}for(let i=0;i<Math.floor(innerWidth*innerHeight/620);i++){let x=rand()*innerWidth,y=rand()*innerHeight,r=rand()**5*1.35+.2;ctx.fillStyle='rgba(190,216,255,'+(.18+rand()*.65)+')';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}}
addEventListener('resize',stars);stars();
const record=document.createElement('button');record.id='record';record.textContent='↓ Видео';record.title='Сохранить 6 секунд вращения в WebM';$('.controls').append(record);
record.onclick=()=>{
if(!window.MediaRecorder||!canv[active].captureStream){record.textContent='Видео недоступно';return;}
const stream=canv[active].captureStream(30);let recorder;
try{recorder=new MediaRecorder(stream,{mimeType:'video/webm'});}catch(e){stream.getTracks().forEach(t=>t.stop());record.textContent='Видео недоступно';return;}
const chunks=[],filename='orbit-planet-'+(current+1)+'.webm';
recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);record.disabled=false;record.textContent='↓ Видео';};
record.disabled=true;record.textContent='● Запись…';recorder.start();setTimeout(()=>{if(recorder.state==='recording')recorder.stop();},6000);
};

let constellationIndex=0;
function constellations(){
const d=Math.min(devicePixelRatio,2);
ctx.save();ctx.setTransform(d,0,0,d,0,0);
const patterns=[
[[[.05,.23],[.10,.19],[.15,.22],[.17,.30],[.12,.34],[.10,.19],[.08,.12]],[[.42,.12],[.46,.17],[.50,.14],[.54,.20],[.59,.18]]],
[[[.07,.15],[.12,.22],[.08,.31],[.17,.34],[.12,.22],[.20,.14]],[[.50,.10],[.55,.14],[.60,.11],[.64,.18],[.58,.22]]],
[[[.04,.28],[.09,.20],[.14,.18],[.18,.24],[.14,.31],[.09,.20]],[[.40,.17],[.46,.12],[.51,.19],[.56,.14],[.61,.21]]]
];
const groups=patterns[constellationIndex%patterns.length];
for(const group of groups){
ctx.strokeStyle='rgba(117,170,231,.20)';ctx.lineWidth=1;ctx.beginPath();
group.forEach(([x,y],i)=>i?ctx.lineTo(x*innerWidth,y*innerHeight):ctx.moveTo(x*innerWidth,y*innerHeight));ctx.stroke();
for(const [x,y] of group){ctx.fillStyle='#badfff';ctx.shadowColor='#70baff';ctx.shadowBlur=9;ctx.beginPath();ctx.arc(x*innerWidth,y*innerHeight,1.8,0,Math.PI*2);ctx.fill();}
ctx.shadowBlur=0;
}
ctx.restore();
}
constellations();addEventListener('resize',constellations);
setInterval(()=>{if(document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;constellationIndex=(constellationIndex+1)%3;stars();constellations();},12000);
function meteor(){
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden){
const el=document.createElement('span');el.className='meteor';
el.style.left=(20+Math.random()*75)+'vw';el.style.top=(Math.random()*55)+'vh';
document.body.append(el);el.addEventListener('animationend',()=>el.remove(),{once:true});
}
setTimeout(meteor,3500+Math.random()*5500);
}
setTimeout(meteor,1200);
