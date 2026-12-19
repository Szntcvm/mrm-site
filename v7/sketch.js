;(()=>{
  const svg=$('#drawing'), form=$('#fit-form')
  const compact=matchMedia('(max-width: 940px)')
  function place(){
    if(compact.matches)$('#kind').parentElement.after($('#sketch'))
    else $('#fit-output').prepend($('#sketch'))
  }
  place()
  compact.addEventListener('change',place)
  const zoom=$('#part-view'), key=document.createElement('p')
  $('#sketch').append(key)
  $('#enlarge-part').onclick=()=>{
    const enlarged=svg.cloneNode(true)
    enlarged.removeAttribute('id')
    const caption=document.createElement('p')
    caption.textContent=svg.getAttribute('aria-label')
    zoom.querySelector('section').replaceChildren(enlarged,caption,key.cloneNode(true))
    zoom.showModal()
  }
  function draw(){
    const type=$('#kind').value
    const read=id=>{
      const v=$('#'+id)?.value.trim().replace(',','.')
      return /^\d{1,9}(?:\.\d{1,3})?$/.test(v)&&Number(v)>0?Number(v):null
    }
    const [a,b,c,h]=['dim0','dim1','dim2','bore'].map(read)
    const n=(v,fallback)=>v!==null?String(v).replace('.',','):fallback
    const clamp=(v,l,u)=>Math.max(l,Math.min(v,u))
    const [A,B,C,H]=['stock0','stock1','stock2','stock-bore'].map(read)
    const blank=A&&B&&a&&b&&A>=a&&B>=b&&(type!=='body'||c&&C>=c)&&(!H||H<=h)
    const extra=(x,y)=>x>y?clamp(60*(x/y-1),3,9):0
    const u=extra(A,a),v=extra(B,b),z=extra(C,c)
    let body='',dims='',labels=[],outline=''
    key.textContent=''
    const text=(x,y,s,angle=0)=>{
      labels.push(s)
      return '<text transform="translate('+x+' '+y+') rotate('+angle+')" text-anchor="middle" fill="#ffae82" font-size="17" font-weight="600">'+s+'</text>'
    }
    function measure(x,y,end,label,vertical=false){
      const size=end-(vertical?y:x)
      return '<g transform="translate('+x+' '+y+') rotate('+(vertical?90:0)+')"><path d="M0 -6V7 M0 0H'+size+' M'+size+' -6v13" stroke="#ff824c"/>'+
        text(size/2,vertical?17:-6,label,vertical?180:0)+'</g>'
    }
    const rect=(x,y,w,h,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>'
    const axis='<path d="M35 83H325" stroke="#a9c2d6" stroke-dasharray="14 4 2 4" fill="none"/>'
    if(type==='ring'){
      const r=h&&a&&h<a?clamp(50*h/a,5,46):$('#bore')?.value.trim()===''?26:0
      if(!r)labels.push('без отверстия')
      const w=a&&b?clamp(100*b/a,14,66):40
      if(blank){
        outline='<circle cx="112" cy="83" r="'+(50+u)+'"/>'+rect(246-w/2-v,33-u,w+2*v,100+2*u)
        if(H&&h)outline+='<circle cx="112" cy="83" r="'+r*H/h+'"/>'
      }
      body='<circle cx="112" cy="83" r="50"/><circle cx="112" cy="83" r="'+r+'" fill="#112131"/>'+
        rect(246-w/2,33,w,100)+'<path d="M'+(246-w/2)+' '+(83-r)+'h'+w+'m0 '+2*r+'h-'+w+'" stroke-dasharray="4 4"/>'+axis
      if(!r)body=body.replace(/<path stroke-dasharray="4 4"[^>]+\/>/,'')
      body+='<path d="M112 21V144" stroke="#a9c2d6" stroke-dasharray="14 4 2 4"/>'
      dims=measure(62,157,162,'Ø'+n(a,'D'))+measure(246-w/2,157,246+w/2,n(b,'H'))+(r?text(112,87,'Ø'+n(h,'d')):'')
    }else if(type==='shaft'||type==='slots'){
      const d=a&&b?clamp(224*a/b,22,92):56
      if(blank){
        outline=rect(68-v,83-d/2-u,224+2*v,d+2*u)
        if(H&&h)outline+='<path d="M68 '+(83-d*H/a/2)+'h224 M68 '+(83+d*H/a/2)+'h224"/>'
      }
      body=rect(68,83-d/2,224,d)
      if(type==='slots')body+=rect(190,76,76,14,7)
      if(h&&a&&h<a){
        const off=d*h/a/2
        body+='<path stroke-dasharray="5 4" d="M68 '+(83-off)+'h224 M68 '+(83+off)+'h224"/>'
      }
      body+=axis
      dims=measure(68,157,292,n(b,'L'))+measure(53,83-d/2,83+d/2,'Ø'+n(a,'D'),true)
      if(h)dims+=text(180,25,'Отверстие Ø'+n(h,'d'))
    }else{
      const frame=type==='frame',cut=type==='contour'
      const w=!cut&&a&&b?clamp(96*a/b,86,174):154
      const depth=!cut&&c&&b?clamp(96*c/b,9,65):26
      if(blank)outline=rect(48-u,34-v,w+2*u,96+2*v)+rect(270-z,34-v,depth+2*z,96+2*v)
      body=rect(48,34,w,96)+rect(270,34,depth,96)
      if(frame)body+=rect(60,46,w-24,72)
      if(cut)body+='<path d="M83 58H166V79H135V108H83Z"/>'
      dims=measure(270,157,270+depth,cut?n(a,'S'):n(c,'H'))
      if(!cut)dims+=measure(48,157,48+w,n(a,'L'))+measure(36,34,130,n(b,'B'),true)
    }
    if(blank){
      const allowances=type==='body'?['по длине '+n(+(A-a).toFixed(3)), 'по ширине '+n(+(B-b).toFixed(3)), 'по высоте '+n(+(C-c).toFixed(3))]:
        ['на радиус '+n(+((A-a)/2).toFixed(4)),(type==='ring'?'по высоте ':'по длине ')+n(+(B-b).toFixed(3))]
      if(H&&h)allowances.push('на расточку по радиусу '+n(+((h-H)/2).toFixed(4)))
      key.textContent='Пунктир — заготовка. Разница размеров, мм — '+allowances.join(', ')+'.'
    }
    svg.innerHTML='<g stroke="#c1dfed" stroke-width="1.5" fill="#213e53">'+body+'</g><g stroke="#62e5ca" stroke-width="1.7" stroke-dasharray="5 3" fill="none">'+outline+'</g>'+dims
    svg.setAttribute('aria-label',$('#kind').selectedOptions[0].text+' · '+labels.join(', ')+'. Условная схема, размеры в мм')
  }
  form.addEventListener('input',draw)
  form.addEventListener('change',draw)
  form.addEventListener('reset',()=>setTimeout(draw))
  draw()
})()
