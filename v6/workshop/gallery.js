{
  const viewer=document.getElementById('shop-view')
  const photo=viewer.querySelector('img')
  const cards=[...document.querySelectorAll('.shop-grid button')]
  let current=0, start=null
  function show(index){
    current=(index+cards.length)%cards.length
    const card=cards[current], item=card.querySelector('img')
    photo.src=item.src
    photo.alt=item.alt
    document.getElementById('shop-index').textContent=(current+1)+' / '+cards.length
    document.getElementById('shop-caption').textContent=card.getAttribute('aria-label')
    document.getElementById('shop-story').textContent=card.dataset.story
  }
  cards.forEach((card,i)=>card.onclick=()=>{
    show(i)
    viewer.showModal()
  })
  document.getElementById('shop-prev').onclick=()=>show(current-1)
  document.getElementById('shop-next').onclick=()=>show(current+1)
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')show(current+1)
    if(e.key==='ArrowLeft')show(current-1)
  })
  photo.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null
  },{passive:true})
  photo.addEventListener('touchcancel',()=>{start=null})
  photo.addEventListener('touchend',e=>{
    if(!start)return
    const dx=e.changedTouches[0].clientX-start.clientX
    const dy=e.changedTouches[0].clientY-start.clientY
    start=null
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(current+(dx<0?1:-1))
  },{passive:true})
}
