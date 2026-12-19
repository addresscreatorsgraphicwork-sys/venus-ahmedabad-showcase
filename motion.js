(()=>{
const canvas=document.querySelector('#water'), ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,frame,last=0,x=0,y=0,ripples=[]
function resize(){
 w=innerWidth;h=innerHeight
 const d=Math.min(devicePixelRatio,2)
 canvas.width=w*d;canvas.height=h*d
 ctx.setTransform(d,0,0,d,0,0)
 draw(performance.now())
}
function draw(now){
 cancelAnimationFrame(frame)
 ctx.clearRect(0,0,w,h)
 ripples=ripples.filter(r=>now-r.start<1550)
 for(let i=0;i<40;i++){
  ctx.beginPath()
  for(let u=-8;u<w+10;u+=8){
   const t=u/w
   let v=h*(.28+i*.012+.19*Math.sin(5*t-.85+i*.042)+.065*Math.cos(9*t+i*.035))
   for(const r of ripples){
    const dist=Math.hypot(u-r.x,v-r.y),age=(now-r.start)/1550
    v+=26*Math.sin((dist-age*540)/35)*Math.exp(-(((dist-age*540)/115)**2))*(1-age)
   }
   ctx.lineTo(u,v)
  }
  ctx.strokeStyle=i%3?'rgba(255,255,255,.66)':'rgba(132,111,77,.14)'
  ctx.lineWidth=.85;ctx.stroke()
 }
 for(const r of ripples){
  const age=(now-r.start)/1550
  for(let i=0;i<3;i++){
   const radius=age*260-i*13
   if(radius<1)continue
   ctx.beginPath();ctx.ellipse(r.x,r.y,radius,radius*.72,0,0,Math.PI*2)
   ctx.strokeStyle='rgba(132,111,77,'+(.21*(1-age)**2)+')'
   ctx.stroke()
   ctx.strokeStyle='rgba(255,255,255,'+(.9*(1-age)**2)+')'
   ctx.beginPath();ctx.ellipse(r.x,r.y+2,radius,radius*.72,0,0,Math.PI*2);ctx.stroke()
  }
 }
 if(ripples.length)frame=requestAnimationFrame(draw)
}
function move(e){
 const now=performance.now()
 if(reduced.matches||now-last<125||Math.hypot(x-e.clientX,y-e.clientY)<15)return
 x=e.clientX;y=e.clientY;last=now
 ripples.push({x,y,start:now})
 if(ripples.length===1)frame=requestAnimationFrame(draw)
}
window.addEventListener('resize',resize)
window.addEventListener('pointermove',move,{passive:true})
window.addEventListener('pointerdown',move,{passive:true})
resize()
document.querySelectorAll('.reel .card,.photo').forEach(card=>{
 card.onpointermove=e=>{
  if(reduced.matches||e.pointerType==='touch')return
  const box=card.getBoundingClientRect(),u=(e.clientX-box.left)/box.width,v=(e.clientY-box.top)/box.height
  card.style.setProperty('--x',(0.5-v)*14+'deg')
  card.style.setProperty('--y',(u-.5)*16+'deg')
  card.style.setProperty('--shine',u*100+'%')
 }
 card.onpointerleave=()=>card.removeAttribute('style')
})
})()

;(()=>{
 const gallery=document.querySelector('.gallery')
 const photos=[...gallery.children]
 const controls=document.querySelectorAll('.controls button')
 let active=0,start=null,swiped=false
 function turn(step){
  active=(active+step+photos.length)%photos.length
  photos.forEach((photo,i)=>{
   const slot=(i-active+photos.length)%photos.length
   photo.dataset.slot=slot
   photo.tabIndex=slot?-1:0
   photo.setAttribute('aria-hidden',String(!!slot))
  })
  document.querySelector('output').textContent='0'+(active+1)+' / 03'
 }
 turn(0)
 controls.forEach((button,i)=>button.onclick=()=>turn(i?1:-1))
 gallery.ondragstart=e=>e.preventDefault()
 gallery.onpointerdown=e=>{swiped=false;start=e.clientX}
 gallery.onpointercancel=()=>start=null
 gallery.onpointerup=e=>{
  if(start!==null&&Math.abs(e.clientX-start)>36){
   swiped=true
   turn(e.clientX<start?1:-1)
  }
  start=null
 }
 gallery.addEventListener('click',e=>{
  const slot=Number(e.target.closest('.card')?.dataset.slot)
  if(swiped||slot){
   e.stopPropagation()
   if(!swiped)turn(slot)
   swiped=false
  }
 },true)
})()

