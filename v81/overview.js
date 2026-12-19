;(()=>{
  const map=document.querySelector('.address-map')
  const [plus,minus]=map.querySelectorAll('button')
  const views=Array.from(document.querySelectorAll('.geo-tabs button'))
  const scales=[1,1,1,1.65,2.7,4.5,8]
  let index=0
  function select(n){
    index=Math.max(0,Math.min(scales.length-1,n))
    const view=Math.min(2,index)
    map.dataset.view=view
    map.style.setProperty('--scale',scales[index])
    views.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===view)))
    plus.disabled=index===scales.length-1
    minus.disabled=index===0
  }
  views.forEach((b,i)=>b.onclick=()=>select(i))
  plus.onclick=()=>select(index+1)
  minus.onclick=()=>select(index-1)
  select(0)
})()
