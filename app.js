"use strict";
const $=s=>document.querySelector(s), canvas=$('#artifact'), ctx=canvas.getContext('2d');
const scenes={
 home:{index:'00 / IDENTITY',caption:'Artifact / live',title:'los33r.'},
 work:{index:'01 / PUBLIC WORK',caption:'Artifact / reconstructed'},
 info:{index:'02 / INFORMATION',caption:'Artifact / calibrated'}
};

let scene='home', rot=.50, tilt=-.20, targetYaw=0, targetPitch=0, drag=null, width=0,height=0, dpr=1, density=9, fragment=0, sceneStart=0, transition=null, burst=0, motionTick=0, mouse={x:-1000,y:-1000},time=0,last=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduce.matches||!ctx, animation=0, inView=true;
const pal={home:[238,230,218],work:[180,230,203],info:[236,213,167]};
const verts=[[-1,-.82,-1],[1,-.82,-1],[1,-.82,1],[-1,-.82,1],[0,1.34,0]];
const faces=[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[3,2,1],[3,1,0]];
const edges=[[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]];
const chars=" .,:;!+*oxOX#%@";
const cage=[[-1.42,-1.13,-1.42],[1.42,-1.13,-1.42],[1.42,-1.13,1.42],[-1.42,-1.13,1.42],[-1.42,1.60,-1.42],[1.42,1.60,-1.42],[1.42,1.60,1.42],[-1.42,1.60,1.42]];
const cageEdges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hash=(x,y,n=0)=>{let v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
// The static pages own their real URLs. Preserve advance/back and the old hash links.
const mount=new URL('.',document.currentScript.src);
const routeUrl=name=>new URL(pageMeta[name].path,mount);
function route(){
 const legacy=location.hash.slice(1).toLowerCase();
 if(Object.hasOwn(scenes,legacy))return legacy;
 const path=location.pathname.replace(/index\.html$/,'').replace(/\/?$/,'/');
 return Object.keys(pageMeta).find(name=>routeUrl(name).pathname===path)||'home';
}
function normalizeLegacy(){
 const legacy=location.hash.slice(1).toLowerCase();
 if(Object.hasOwn(scenes,legacy)){history.replaceState(null,'',routeUrl(legacy));}
}
function syncMetadata(name){
 const data=pageMeta[name], url=new URL(data.path,siteOrigin).href;
 document.title=data.title;
 for(const [selector,value] of [
  ['meta[name="description"]',data.description],
  ['meta[property="og:title"]',data.title],
  ['meta[property="og:description"]',data.description],
  ['meta[property="og:url"]',url],
  ['meta[name="twitter:title"]',data.title],
  ['meta[name="twitter:description"]',data.description]
 ]){const node=$(selector);if(node)node.content=value}
 $('link[rel="canonical"]').href=url;
}
function setupNavigation(){
 for(const link of document.querySelectorAll('a[data-route]')){
  const name=link.dataset.route;if(!Object.hasOwn(scenes,name))continue;
  link.href=routeUrl(name).href;
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target)return;
   event.preventDefault();
   const target=routeUrl(name);
   if(target.pathname!==location.pathname||location.hash||location.search)history.pushState(null,'',target);
   navigate();
  });
 }
 normalizeLegacy();
}
function navigate(initial=false){
 const next=route();if(initial===true||paused||!ctx||document.hidden||!inView){transition=null;burst=0;document.body.classList.remove('transitioning','section-out');applyScene(next);return}
 if(next===scene&&!transition)return;
 transition={from:scene,to:next,start:time,switched:false,angle:rot,fromColor:pal[scene].slice()};
 document.body.classList.add('transitioning','section-out');
 $('#caption').textContent='Artifact / reconfiguring';$('#signal').textContent='RECONFIGURING SIGNAL';
}
function applyScene(next){
 scene=next;sceneStart=time;syncMetadata(scene);
 document.body.dataset.scene=scene;$('#sceneIndex').textContent=scenes[scene].index;$('#caption').textContent=scenes[scene].caption;
 document.querySelectorAll('nav a').forEach(a=>a.dataset.route===scene?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#homeCopy').hidden=scene!=='home';const panel=$('#panel');panel.hidden=scene==='home';panel.replaceChildren(renderScene(scene));panel.scrollTop=0;document.body.classList.remove('section-out');
 if(paused){fragment=scene==='work'?.18:0;draw(time)}
}
window.addEventListener('popstate',()=>{normalizeLegacy();navigate()});
window.addEventListener('hashchange',()=>{normalizeLegacy();navigate()});
function canAnimate(){return !paused&&!!ctx&&!document.hidden&&inView}
function stopAnimation(){if(animation){cancelAnimationFrame(animation);animation=0}last=0}
function updateRendering(){
 if(canAnimate()){if(!animation){last=0;animation=requestAnimationFrame(frame)}}
 else {stopAnimation();if(transition){const next=transition.to;transition=null;burst=0;document.body.classList.remove('transitioning','section-out');applyScene(next)}}
}
document.addEventListener('visibilitychange',updateRendering);
if('IntersectionObserver' in window) new IntersectionObserver(entries=>{inView=entries.some(entry=>entry.isIntersecting);updateRendering()},{threshold:0.01}).observe(canvas);
function syncMotion(){document.body.classList.toggle('motion-paused',paused);const b=$('#motion');b.textContent=paused?'Resume motion':'Pause motion';b.setAttribute('aria-pressed',String(paused));updateRendering();if(paused){if(transition){let target=transition.to;transition=null;burst=0;document.body.classList.remove('transitioning','section-out');applyScene(target)}$('#signal').textContent='MOTION PAUSED';draw(time)}else if(!transition){$('#signal').textContent='TRANSMISSION ACTIVE'}}
$('#motion').addEventListener('click',()=>{paused=!paused;syncMotion()});$('#reset').addEventListener('click',()=>{rot=.50;tilt=-.20;targetYaw=targetPitch=0;draw(time)});
reduce.addEventListener('change',e=>{paused=e.matches;syncMotion()});
canvas.addEventListener('pointermove',e=>{if(transition)return;let b=canvas.getBoundingClientRect();mouse.x=e.clientX-b.left;mouse.y=e.clientY-b.top;if(drag){rot+=(e.clientX-drag.x)*.007;targetPitch=clamp(targetPitch+(e.clientY-drag.y)*.002,-.5,.5);drag={x:e.clientX,y:e.clientY};draw(time)}else{targetYaw=(mouse.x/width-.5)*.7;targetPitch=(mouse.y/height-.5)*.32}});
canvas.addEventListener('pointerdown',e=>{if(transition)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
function release(){drag=null;targetYaw=0;targetPitch=0}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('pointerleave',()=>{if(!drag){mouse={x:-1000,y:-1000};targetYaw=targetPitch=0}});
canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(transition)return;if(e.key==='ArrowLeft')rot-=.14;if(e.key==='ArrowRight')rot+=.14;if(e.key==='ArrowUp')tilt=clamp(tilt-.08,-.85,.65);if(e.key==='ArrowDown')tilt=clamp(tilt+.08,-.85,.65);draw(time)});
let yaw=0,pitch=0;
function resize(){const b=canvas.getBoundingClientRect();if(b.width<1||b.height<1)return;const w=b.width,h=b.height,ratio=Math.min(devicePixelRatio||1,1.8,Math.sqrt(2400000/(w*h)));if(Math.abs(w-width)<.25&&Math.abs(h-height)<.25&&ratio===dpr)return;width=w;height=h;dpr=ratio;canvas.width=Math.max(1,Math.floor(width*dpr));canvas.height=Math.max(1,Math.floor(height*dpr));if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);draw(time)}
if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
function rotate(v,ry,rx){const c=Math.cos(ry),s=Math.sin(ry),C=Math.cos(rx),S=Math.sin(rx);const x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c;return[x,v[1]*C-z*S,v[1]*S+z*C]}
let buffers=null;
function draw(t){
 if(!ctx||!width||!height)return;
 ctx.clearRect(0,0,width,height);
 const mobile=matchMedia('(max-width:640px)').matches, home=scene==='home', cy=height*(home?.44:.48),cx=width*.5;
 const scale=Math.min(width*(mobile?.26:.235),height*(home?.27:.29))*(1-fragment*.14)*(1-burst*.27),dist=5.1;
 let ry=rot+yaw,rx=tilt+pitch+burst*.24,hover=paused?0:Math.sin(t*.8)*.045;
 const project=v=>{let q=rotate(v,ry,rx), f=dist/(dist-q[2]);return {x:cx+q[0]*scale*f,y:cy-q[1]*scale*f+hover*scale,z:q[2],q}};
 // Wide, subtle cage and a projected grounding shadow define the 3D space.
 ctx.save();ctx.strokeStyle='rgba(173,171,166,'+(.24+burst*.24)+')';ctx.lineWidth=.85;ctx.setLineDash([3,5]);ctx.lineDashOffset=-t*6;let cp=cage.map(project);
 cageEdges.forEach(([a,b])=>{ctx.beginPath();ctx.moveTo(cp[a].x,cp[a].y);ctx.lineTo(cp[b].x,cp[b].y);ctx.stroke()});ctx.setLineDash([]);
 ctx.beginPath();ctx.ellipse(cx,cy+scale*1.35,scale*.86,scale*.085,0,0,Math.PI*2);ctx.strokeStyle='rgba(173,171,166,.18)';ctx.stroke();ctx.restore();
 const baseW=mobile?density*.72:density*.83,baseH=mobile?density*.96:density*1.08,quality=Math.max(1,Math.sqrt((width*height)/(baseW*baseH*40000))),cellW=baseW*quality,cellH=baseH*quality,cols=Math.ceil(width/cellW),rows=Math.ceil(height/cellH);
 if(!buffers||buffers.size!==cols*rows)buffers={size:cols*rows,zbuf:new Float32Array(cols*rows),shades:new Float32Array(cols*rows),fids:new Int8Array(cols*rows)};
 const {zbuf,shades,fids}=buffers;zbuf.fill(-1e9);fids.fill(-1);
 const smooth=fragment+burst*.45,progress=transition?clamp((t-transition.start)/1.20,0,1):1, rgb=transition?transition.fromColor.map((x,i)=>Math.round(lerp(x,pal[transition.to][i],progress))):pal[scene];
 for(let i=0;i<faces.length;i++){
  const face=faces[i],base=face.map(n=>verts[n]);let center=base.reduce((acc,v)=>acc.map((k,j)=>k+v[j]/3),[0,0,0]);
  const offset=i<4?smooth*.75:0;const len=Math.hypot(center[0],center[2])||1;
  let points=base.map(v=>project([v[0]+center[0]/len*offset,v[1]+offset*.04,v[2]+center[2]/len*offset]));
  const [a,b,c]=points,den=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(den)<.002)continue;
  const u=[b.q[0]-a.q[0],b.q[1]-a.q[1],b.q[2]-a.q[2]],v=[c.q[0]-a.q[0],c.q[1]-a.q[1],c.q[2]-a.q[2]];
  let norm=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];let nl=Math.hypot(...norm);norm=norm.map(n=>n/nl);
  let brightness=clamp(.24+.78*Math.abs(norm[0]*-.36+norm[1]*.70+norm[2]*.63),.19,.99);
  let minX=clamp(Math.floor(Math.min(a.x,b.x,c.x)/cellW),0,cols-1),maxX=clamp(Math.ceil(Math.max(a.x,b.x,c.x)/cellW),0,cols-1),minY=clamp(Math.floor(Math.min(a.y,b.y,c.y)/cellH),0,rows-1),maxY=clamp(Math.ceil(Math.max(a.y,b.y,c.y)/cellH),0,rows-1);
  for(let iy=minY;iy<=maxY;iy++)for(let ix=minX;ix<=maxX;ix++){
   let x=(ix+.5)*cellW,y=(iy+.5)*cellH;
   let A=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/den,B=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/den,C=1-A-B;
   if(A<-.015||B<-.015||C<-.015)continue;let depth=A*a.z+B*b.z+C*c.z,j=iy*cols+ix;if(depth<zbuf[j])continue;
   zbuf[j]=depth;fids[j]=i;
   let border=Math.min(A,B,C),band=Math.sin(A*40+B*12+t*1.7),radial=Math.sin((A-B)*23);
   let scan=Math.exp(-Math.pow((y-cy)/Math.max(scale,1)-Math.sin(t*.56)*.75,2)*75);
   let brush=Math.exp(-((x-mouse.x)**2+(y-mouse.y)**2)/6400);
   shades[j]=clamp(brightness*(.7+hash(ix,iy,i)*.32)+.075*band+.07*radial+.20*scan+.24*brush+(border<.046?.19:0),.09,1);
  }
 }
 ctx.font=String(Math.round(cellH*.93))+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 for(let j=0;j<fids.length;j++){if(fids[j]<0)continue;let ix=j%cols,iy=Math.floor(j/cols),val=shades[j];const n=hash(ix,iy,Math.floor(t*4)+fids[j]*17),base=Math.floor(val*(chars.length-1));const delta=n<.075?1:n>.96?-1:0;let ch=chars[clamp(base+delta,1,chars.length-1)];
  let alpha=.36+val*.54,x=(ix+.5)*cellW,y=(iy+.57)*cellH;
  if(burst>.01){const spread=hash(ix,iy,51),theta=hash(ix,iy,52)*Math.PI*2;
    const wave=clamp((burst+.20-spread)*1.5,0,1);const length=Math.min(width,height)*.15*wave;
    x+=Math.cos(theta)*length;y+=Math.sin(theta)*length;alpha*=1-wave*.40;
    if(wave>.42)ch='.:+*#@'[Math.floor(hash(ix,iy,Math.floor(t*13))*6)];
  }
  ctx.fillStyle='rgba('+rgb.join(',')+','+alpha.toFixed(2)+')';ctx.fillText(ch,x,y);
 }
 // Particles follow the artifact during scene reconstruction.
 if(smooth>.09){
  ctx.font='10px monospace';for(let i=0;i<95;i++){let p=hash(i,8),q=hash(i,19),theta=p*Math.PI*2,r=scale*(.95+q*.85),x=cx+Math.cos(theta+t*.1)*r*smooth,y=cy+Math.sin(theta+t*.1)*r*.72;ctx.fillStyle='rgba('+rgb.join(',')+','+(.10+q*.26)*Math.min(1,smooth*2)+')';ctx.fillText(chars[1+Math.floor(hash(i,Math.floor(t*2))*7)],x,y)}
 }
 // Discrete reticle / status, blank of unnecessary decoration.
 ctx.fillStyle='rgba('+rgb.join(',')+',.32)';ctx.font='10px monospace';ctx.textAlign='left';if(width>380){ctx.fillText('x:'+String(Math.round(ry*100)%360).padStart(3,'0')+'  y:'+String(Math.round(rx*100)).padStart(3,'0'),cx-scale*1.32,cy+scale*1.64)}
}
function frame(now){
 animation=0;if(!canAnimate())return;const dt=last?Math.min(.065,(now-last)/1000):0;last=now;time+=dt;
 if(transition){
   const progress=clamp((time-transition.start)/1.20,0,1);burst=Math.pow(Math.sin(Math.PI*progress),1.75);
   // Continuous accelerated turn; no angle jump at either end.
   rot=transition.angle+(progress*progress*(3-2*progress))*1.40;
   if(progress>=.43&&!transition.switched){transition.switched=true;applyScene(transition.to)}
   if(progress>=1){transition=null;burst=0;document.body.classList.remove('transitioning','section-out');$('#signal').textContent='TRANSMISSION ACTIVE';$('#caption').textContent=scenes[scene].caption}
 }else if(!drag)rot+=dt*.15;
 yaw=lerp(yaw,targetYaw,1-Math.exp(-dt*5));pitch=lerp(pitch,targetPitch,1-Math.exp(-dt*5));
 let goal=scene==='work'?.19:0;fragment=lerp(fragment,goal,1-Math.exp(-dt*4));
 // A 40 fps rendering budget keeps the text effect responsive on slower devices.
 if(now-motionTick>=24){draw(time);motionTick=now}animation=requestAnimationFrame(frame)
}
setupNavigation();
if(ctx){canvas.hidden=false;$('#artifactFallback').hidden=true;$('#motion').disabled=false;$('#reset').disabled=false}
else{canvas.hidden=true;$('#artifactFallback').hidden=false;$('#motion').disabled=true;$('#reset').disabled=true}
navigate(true);resize();syncMotion();
