;(()=>{
  const movie=$('.film8 video'), timeline=$('#timeline')
  const steps=[[0,'Чертёж'],[4.25,'Заготовка'],[6.15,'Токарная обработка'],[12.25,'Фрезерование паза'],[16.2,'Готовый вал']]
  let visible=false,pausedByUser=false,manual=false
  const play=()=>movie.play().catch(()=>{})
  const buttons=steps.map(([start,title],i)=>{
    const b=document.createElement('button')
    b.innerHTML='<span>0'+(i+1)+'</span>'+title
    b.onclick=()=>{
      manual=true
      pausedByUser=false
      const seek=()=>{movie.currentTime=start;play()}
      if(movie.readyState)seek()
      else{movie.addEventListener('loadedmetadata',seek,{once:true});movie.load()}
    }
    timeline.append(b)
    return b
  })
  function update(){
    const n=steps.filter(([t])=>movie.currentTime>=t).length-1
    buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===n)))
  }
  function sync(){
    if(!visible||document.hidden)movie.pause()
    else if(!pausedByUser&&(!reduce.matches||manual))play()
  }
  movie.addEventListener('timeupdate',update)
  movie.addEventListener('play',()=>{pausedByUser=false})
  movie.addEventListener('pause',()=>{if(visible&&!document.hidden)pausedByUser=true})
  document.addEventListener('visibilitychange',sync)
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.38
    sync()
  },{threshold:[0,.38]}).observe(movie)
  update()
})()
