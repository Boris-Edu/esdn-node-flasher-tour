const screens = [
 ['Compare settings','The highlighted TDC row shows a 30-minute upload interval. The hourly template expects 60.','images/compare.png'],
 ['Choose firmware','Check the running version against Dragino firmware stored on your Mac, even offline.','images/firmware.png'],
 ['Flash firmware','Simulation · The node has acknowledged 81,920 of 115,716 bytes.','images/flash.png'],
 ['Find a node','Match the device ID, then choose Connect to read its settings.','images/find.png'],
 ['Saved nodes','Import a device key table once. Saved AT PINs are matched by the full DevEUI or IMEI.','images/saved-nodes.png'],
 ['Templates folder','Share a saved JSON file or keep separate versions for each site.','images/templates.jpg'],
 ['Edit a template','The eye compares a setting. The pencil allows changes after confirmation.','images/editor.png'],
 ['Bluetooth guide','The radio acknowledges delivery. The node confirms login.','images/ble-guide.png'],
 ['BLE terminal','The AT+TDC=? query returns the upload interval in seconds.','images/terminal.png']
];
const flash = [
 ['Review','Simulation · Check the chosen version and device before confirming.','images/flash-review.png'],
 ['Write',screens[2][1],screens[2][2]],
 ['Reboot','Simulation · All bytes arrived. The app waits for the node to restart.','images/flash-check.png'],
 ['Verify','Simulation · The node reported the expected firmware version, 1.2.0.','images/flash-verified.png']
];
const $=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=$('.menu');
function setMenu(open){
  $('#links').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});

// A local illustration of radio signals along a ridgeline. No network or location data.
const canvas=$('#terrain'), ctx=canvas.getContext('2d');
function terrain(){
 const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(devicePixelRatio,2);
 canvas.width=w*scale; canvas.height=h*scale;ctx.scale(scale,scale);
 const phone=w<760;
 const Y=$('.hero').offsetHeight-(phone?9:Math.min(72,Math.max(0,(w-1050)*.2)));
 const extent=phone?w*.6:Math.min(w*.58,990);
 for(const right of [false,true]){
  ctx.save();
  if(right){ctx.translate(w,0);ctx.scale(-1,1)}
  const rgb=right?'254,201,35':'169,124,201';
  const tone=a=>'rgba('+rgb+','+a+')';
  const wave=(x,t)=>{
    const p=x/extent, phase=right?1.1:0;
    return Y+(phone?72:182)*(t*1.26-.54+.21*Math.sin(p*11+phase+t*3.7)+.27*Math.sin(p*6-1.5+phase-t*2.4)+.2*Math.cos(p*17-t*2.1+phase)+p*.86);
  };
  const drift=ctx.createLinearGradient(0,0,extent,0);
  drift.addColorStop(0,tone(.72));drift.addColorStop(.32,tone(.48));drift.addColorStop(.68,tone(.16));drift.addColorStop(1,tone(0));
  ctx.strokeStyle=drift;
  const count=phone?38:66;
  for(let i=0;i<count;i++){
    const t=i/count;
    ctx.globalAlpha=(1-t)*.88+.06;ctx.lineWidth=i%9===0?1.2:.68;
    ctx.beginPath();
    for(let x=0;x<=extent;x+=2) ctx.lineTo(x,wave(x,t));
    ctx.stroke();
  }
  ctx.globalAlpha=1;
  for(const [pct,t,rise] of (right?[[.14,.23,113],[.31,.32,50],[.056,.84,68]]:[[.18,.16,112],[.33,.52,62],[.054,.7,48]])){
    // Keep the signal rings clear of the copy as the hero narrows.
    const edge=rise>100&&!phone&&w<1410;
    const x=edge?Math.max(22,(w-1080)/2-44):pct*extent;
    const base=wave(x,t),y=base-rise*(phone ? .36 : edge ? .54 : 1),size=pct<.1?.57:pct>.3?.74:1;
    if(rise>100){
      const point=all('.beacon')[Number(right)];
      point.style.left=(right?w-x:x)+'px';point.style.top=y+'px';
    }
    const glow=ctx.createRadialGradient(x,y,0,x,y,80);
    glow.addColorStop(0,tone(.22));glow.addColorStop(1,tone(0));
    ctx.fillStyle=glow;ctx.fillRect(x-80,y-80,160,160);
    ctx.strokeStyle=tone(.65);ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x,y);ctx.stroke();
    ctx.beginPath();ctx.ellipse(x,base,10,3,0,0,2*Math.PI);ctx.stroke();
    ctx.shadowBlur=15;ctx.shadowColor=tone(1);
    ctx.fillStyle=right?'#fec923':'#e5d1e8';
    ctx.beginPath();ctx.arc(x,y,3.5*size,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    for(let n=1;n<=3;n++){
      ctx.beginPath();ctx.arc(x,y,(phone?7:11)*n*size,0,2*Math.PI);
      ctx.strokeStyle=tone(.75-.2*n);ctx.stroke();
    }
  }
  ctx.restore();
 }
}
const landscape=new ResizeObserver(terrain);
landscape.observe(canvas);
landscape.observe($('.hero'));

const gallery=$('#screens'), dialog=$('#gallery-view'), detailView=$('#detail'),rail=$('#rail'),stages=$('#stages');
const shot=$('#shot'),large=$('#large img');
let current=0,stage=1;
function button(parent,title,action) {
 const b=document.createElement('button');
 b.title=title;b.setAttribute('aria-label',title);b.onclick=action;parent.append(b);
 return b;
}
screens.forEach(([name,detail,url],i)=>{
 const b=button(rail,name,()=>show(i));
 const img=new Image();img.alt='';img.src=url;b.append(img);
});
flash.forEach(([step],i)=>{
 button(stages,step,()=>{stage=i;show(2)}).textContent=step;
});
function show(i){
 current=(i+screens.length)%screens.length;
 const [name,detail,url]=screens[current];
 const flashing=current===2;
 const [step,caption,frame]=flash[stage];
 $('#title').textContent=name;
 $('#note').textContent=flashing?caption:detail;
 $('#count').textContent=String(current+1).padStart(2,'0')+' / '+String(screens.length).padStart(2,'0');
 shot.src=flashing?frame:url;
 shot.alt=name+(flashing?' · '+step:'')+'. '+$('#note').textContent;
 $('#gallery-view .toolbar b').textContent=name+(flashing?' · '+step:'');
 if(dialog.open)expand();
 stages.inert=!flashing;
 stages.setAttribute('aria-hidden',String(!flashing));
 $('.switcher').classList.toggle('flashing',flashing);
 $('.switcher .hint').setAttribute('aria-hidden',String(flashing));
 Array.from(stages.children).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===stage)));
 Array.from(rail.children).forEach((b,n)=>b.setAttribute('aria-current',String(n===current)));
 const thumb=rail.children[current];
 rail.scrollLeft+=thumb.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-thumb.clientWidth)/2;
 if(!reduced.matches)shot.animate([{opacity:.4},{opacity:1}],{duration:245});
}
function expand(){
 large.src=shot.src;large.alt=shot.alt;
 $('#large').classList.remove('actual');
 if(!dialog.open)dialog.showModal();
 $('#large').scrollTo(0,0);
}
$('.picture').onclick=$('.zoom').onclick=expand;
$('#large').onclick=e=>{if(e.target===large)$('#large').classList.toggle('actual');else dialog.close()};
$('#close').onclick=()=>dialog.close();
all('.prev').forEach(b=>b.onclick=()=>show(current-1));
all('.next').forEach(b=>b.onclick=()=>show(current+1));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')setMenu(false);
 if(detailView.open)return;
 if(!dialog.open && !gallery.contains(document.activeElement) && (gallery.getBoundingClientRect().top>innerHeight/2 || gallery.getBoundingClientRect().bottom<innerHeight/2))return;
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key==='ArrowRight')show(current+1);
 else if(e.key==='ArrowLeft')show(current-1);
 else if(e.key==='Home')show(0);
 else if(e.key==='End')show(screens.length-1);
 else return;
 e.preventDefault();
});
for(const el of [$('.picture'),$('#large')]){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!start||el.classList.contains('actual'))return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>42&&Math.abs(dx)>1.5*Math.abs(dy)){e.preventDefault();show(current+(dx<0?1:-1))}
  start=null;
 },{passive:false});
}
const destinations={'#screens':0,'#saved':4,'#library':1,'#firmware':2,'#terminal':8,'#guide':7};
function route(){
 const dest=destinations[location.hash];
 if(dest===undefined)return;
 stage=dest===2?0:1;show(dest);
 gallery.focus({preventScroll:true});gallery.scrollIntoView({block:'start'});
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{if(location.hash===a.hash)route()}));
window.addEventListener('hashchange',route);
show(0);route();

// Workflow timer runs only when the simulation is visible.
// Hotspots are percentages of the sample app windows, independent of screen size.
const captures=[
 ['images/find.png','Find a Bluetooth node — Creek Station 02 and its Connect button',2,34,96,11],
 ['images/terminal.png','BLE terminal — write acknowledgment and PIN accepted',2.5,37.2,67,8.6],
 ['images/settings-review.png','Status column — an amber warning marks the upload interval',86.1,33.2,13.1,47.3],
 ['images/settings-verified.png','Status column — all settings now have green checkmarks',86.1,33.2,13.1,47.3]
];
function mark(container,n){
 const [url,caption,...bounds]=captures[n], image=container.querySelector('img');
 container.classList.toggle('status-focus',n===2||n===3);
 image.src=url;image.alt=caption;
 ['--x','--y','--w','--h'].forEach((k,i)=>container.style.setProperty(k,bounds[i]+'%'));
}
$('#focus').onclick=()=>{
 const marked=$('.marked');
 mark(marked,active);
 $('#detail .toolbar b').textContent=steps[active].querySelector('strong').textContent;
 detailView.showModal();sync();
 const scroller=$('.inspect');
 // Keep the relevant part of the window in view on a phone.
 const focalX=[.8,.38,.93,.93][active];
 scroller.scrollLeft=scroller.scrollWidth*focalX-scroller.clientWidth/2;
 scroller.scrollTop=marked.offsetHeight*(captures[active][3]+captures[active][5]/2)/100-scroller.clientHeight/2;
};
$('#detail button').onclick=()=>detailView.close();
detailView.addEventListener('close',()=>sync());
const steps=all('#steps button'), scenes=all('.demo');
let active=0,elapsed=0,last=0,visible=false,playing=!reduced.matches,frameID;
function step(n){
 $('.simulation').classList.remove('manual');
 active=n;elapsed=0;
 mark($('#focus'),n);
 if(!reduced.matches){
   $('#focus').animate([{opacity:.5},{opacity:1}],{duration:300});
 }
 steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
 scenes.forEach((s,i)=>s.hidden=i!==active);
 $('.progress i').style.transform='scaleX(0)';
}
function tick(now){
 elapsed+=Math.min(now-last,150);last=now;
 if(elapsed>=6200)step((active+1)%steps.length);
 $('.progress i').style.transform='scaleX('+elapsed/6200+')';
 frameID=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(frameID);
 $('#pause').textContent=playing?'Pause':'Play';
 const running=playing&&visible&&!document.hidden&&!dialog.open&&!detailView.open;
 $('.simulation').classList.toggle('paused',!running);
 if(running){last=performance.now();frameID=requestAnimationFrame(tick)}
}
$('#pause').onclick=()=>{playing=!playing;sync()};
steps.forEach((b,i)=>b.onclick=()=>{step(i);$('.simulation').classList.add('manual');playing=false;sync()});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.26}).observe($('.simulation'));
document.addEventListener('visibilitychange',sync);
dialog.addEventListener('close',sync);
new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;sync()}});
step(0);sync();
