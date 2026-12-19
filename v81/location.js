;(()=>{
  const map=document.querySelector('.address-map')
  const [plus,minus]=map.querySelectorAll('button')
  const scales=[1,1.65,2.7,4.5,8]
  let index=1
  function zoom(delta){
    index=Math.max(0,Math.min(scales.length-1,index+delta))
    map.style.setProperty('--scale',scales[index])
    plus.disabled=index===scales.length-1
    minus.disabled=index===0
  }
  plus.onclick=()=>zoom(1)
  minus.onclick=()=>zoom(-1)
  zoom(0)
})()
