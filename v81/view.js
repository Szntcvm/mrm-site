;(()=>{
const panel=document.querySelector('#machining')
const host=panel.querySelector('.viewport81')
const pause=panel.querySelector('#motion'), expand=panel.querySelector('#expand-model')
const steps=Array.from(panel.querySelectorAll('#timeline81 button'))
const titles=['Ступенчатый вал','Точение шейки','Шпоночный паз']
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let visible=false,playing=!reduced.matches,frame=0,last=0,model,loading=false,time=0
// Start with an overview, then move to each cutting operation.
function render(){
 const t=(time+16)%20
 const idx=time<4?0:time<12?1:2
 const fraction=idx?((time-4)%8)/8:time/4
 const label=panel.querySelector('#operation')
 if(label.textContent!==titles[idx]){
   label.textContent=titles[idx]
   panel.querySelector('#opnum').textContent='0'+(idx+1)+' / 03'
 }
 steps.forEach((b,i)=>{
   b.style.setProperty('--progress',i<idx?1:i===idx?fraction:0)
   b.setAttribute('aria-current',String(i===idx))
 })
 // Mask the transition from the finished example to the next workpiece.
 host.style.opacity=Math.min(1,Math.abs(t-20)*6+.12,t*6+.12)
 model?.draw(t)
}
function tick(now){
 const elapsed=last?Math.min(120,now-last):0
 last=now;time=(time+elapsed/1000)%20
 render()
 frame=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(frame);last=0
 pause.setAttribute('aria-label',playing?'Пауза':'Продолжить')
 pause.querySelector('path').setAttribute('d',playing?'M8 5v14m8-14v14':'M7 5l11 7-11 7Z')
 if(model&&visible&&!document.hidden&&playing)frame=requestAnimationFrame(tick)
}
function resize(){model?.resize();render()}
function fallback(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 host.replaceChildren(canvas)
 canvas.width=1000;canvas.height=560
 const cache=new Map()
 let active=-1
 function sheet(k){
   if(!cache.has(k)){
     const image=new Image()
     image.onload=()=>{if(Math.floor((time+16)%20)===k)render()}
     image.src='v81/frames/'+k+'.webp'
     cache.set(k,image)
   }
   return cache.get(k)
 }
 model={resize(){},draw(t){
   const n=Math.floor(t*10),key=Math.floor(t)
   if(n===active)return
   const image=sheet(key)
   if(!image.naturalWidth)return
   ctx.clearRect(0,0,1000,560)
   ctx.drawImage(image,0,n%10*560,1000,560,0,0,1000,560)
   active=n
   if(playing&&visible)sheet((key+1)%20)
   for(const k of cache.keys())if(k!==key&&k!==(key+1)%20)cache.delete(k)
 }}
 resize();sync()
}
async function load(){
 if(loading)return
 loading=true
 try{
  const {build}=await import('./shaft.js')
  model=build(host,fallback)
  resize();sync()
 }catch{fallback()}
}
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){load();o.disconnect()}},{rootMargin:'700px 0px'}).observe(panel)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(host)
new ResizeObserver(resize).observe(host)
document.addEventListener('visibilitychange',sync)
reduced.addEventListener('change',()=>{playing=!reduced.matches;sync()})
pause.onclick=()=>{playing=!playing;sync()}
steps.forEach((b,i)=>b.onclick=()=>{
 time=[.6,6.6,14.4][i];render()
})
function enlarge(){
 const on=panel.classList.toggle('expanded')
 expand.setAttribute('aria-label',on?'Свернуть модель':'Развернуть модель')
 expand.querySelector('path').setAttribute('d',on?'M5 5l14 14M5 19L19 5':'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6')
 for(const e of document.querySelectorAll('header,footer,main > :not(#example)'))e.inert=on
 resize()
}
expand.onclick=enlarge
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('expanded'))enlarge()})
render();sync()
})()
