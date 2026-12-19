// Disabled on static previews. Enabled only on a configured HTTPS deployment.
;(()=>{
  if(location.protocol!=='https:'||!document.querySelector('meta[name="mrm-orders"][content="enabled"]'))return
  const send=$('#send-direct'), receipt=$('#receipt'), email=form.elements.email
  $('#delivery-note').textContent='Проверьте заявку перед отправкой. Для ответа укажите электронную почту.'
  email.required=true
  $('#extras').open=true
  $('#extras summary').textContent='Почта для ответа * и поставка'
  form.addEventListener('submit',()=>{
    if(review.hidden)return
    const big=active.files.length>12||active.files.reduce((n,f)=>n+f.size,0)>10*1024*1024
    send.hidden=big
    send.disabled=!!active.pending||active.sent===draft.textContent
    receipt.textContent=big?'Для прямой отправки допускается до 12 файлов и 10 МБ суммарно. Отправьте письмо вручную.':
      active.pending?'Отправляем…':send.disabled?'Письмо с такими данными уже принято почтовым сервером.':''
    review.querySelector('.fine').textContent='Для самостоятельной отправки можно скачать письмо или текст. При переходе в почту приложите файлы вручную.'
  })
  send.onclick=async()=>{
    const item=active, body=draft.textContent, reply=email.value, files=[...item.files]
    item.pending=true
    send.disabled=true
    receipt.textContent='Отправляем…'
    try{
      const payload=[]
      for(const file of files){
        const encoded=await encodePart(new Uint8Array(await file.arrayBuffer())).text()
        payload.push({name:file.name,content:encoded.replace(/\s/g,'')})
      }
      const res=await fetch('/api/orders',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({reply,body,files:payload}),signal:AbortSignal.timeout(45000)})
      if(!res.ok||(await res.json()).accepted!==true)throw Error()
      item.sent=body
    }catch{
      // Delivery cannot be assumed after an interrupted response.
    }finally{
      item.pending=false
      if(item===active&&!review.hidden){
        send.disabled=item.sent===draft.textContent
        receipt.textContent=send.disabled?'Письмо принято почтовым сервером.':'Отправка не подтверждена. Проверьте данные или свяжитесь с МРМ по телефону.'
      }
    }
  }
})()
