const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px), (max-height:550px)')
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>'
function enter(el){if(!reduce.matches)el.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:420,easing:'ease-out'})}
const menu=$('#menu')
function toggle(on){menu.classList.toggle('open',on);$('#burger').setAttribute('aria-expanded',on)}
$('#burger').onclick=()=>toggle(!menu.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);void 0}})
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))toggle(false);if(!e.target.closest('.product'))void 0})
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();$(a.getAttribute('href')).scrollIntoView({behavior:reduce.matches?'instant':'smooth'})})
const details=$('#details'),quote=$('#quote')
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})})
function accordion(id,items){$(id).innerHTML=items.map(([t,b])=>'<details name="'+id.slice(1)+'"><summary>'+t+icon('plus')+'</summary><p>'+b+'</p></details>').join('')}
accordion('#questions',[
['Можно начать с эскиза или образца?','Да. Пришлите эскиз с основными размерами или фотографии образца. Для изготовления согласуем рабочий чертёж и требования к приёмке.'],
['Можно заказать одну деталь?','Да, изготавливаем единичные детали и партии. Если планируется серия, укажите количество для первой поставки и общий объём.'],
['От чего зависят цена и срок?','Учитываем материал, размеры заготовки, сложность обработки, допуски и объём контроля. Для расчёта пришлите чертёж, количество и желаемый срок поставки.']])
const form=$('#request'),review=$('#review'),draft=$('#draft'),mail=$('#mail')
const drop=$('#drop'),msg=$('#formMsg')
const drafts=new Map()
let active
function changeRequest(message){
  if(active){
    active.values=Object.fromEntries(new FormData(form))
    delete active.values.files
  }
  if(!drafts.has(message))drafts.set(message,{files:[],subject:'Запрос в МРМ',message,values:{}})
  active=drafts.get(message)
  active.message=message
  form.reset()
  for(const name of ['phone','email','count','comment'])form.elements[name].value=active.values[name]||''
  $('#file-notice').textContent=''
  showFiles()
}
function openForm(service='',preset={}){
  changeRequest(preset.message||(service?'Изделие — '+service:''))
  $('#selection-text').textContent=active.message
  $('#quote-selection').hidden=!active.message
  review.hidden=true
  form.hidden=false
  msg.textContent=''
  if(!quote.open)quote.showModal()
  quote.scrollTop=0
}
$('#remove-selection').onclick=()=>{
  active.message=''
  $('#quote-selection').hidden=true
}
quote.setAttribute('aria-label','Запрос в МРМ')
if(location.hash==='#request-quote')openForm('Вал по чертежу')
if(location.hash==='#machines-made')$('#products').scrollIntoView()
all('[data-quote]').forEach(b=>b.onclick=()=>openForm('',b.closest('#quality')?{message:'Вопрос по приёмке и документам ОТК.'}:{}))
function showFiles(){
  const target=$('#attachments')
  target.replaceChildren()
  active.files.forEach((f,i)=>{
    const li=document.createElement('li'),b=document.createElement('button')
    li.textContent=f.name+' · '+Math.ceil(f.size/1024)+' КБ'
    b.type='button'
    b.textContent='Убрать'
    b.setAttribute('aria-label','Убрать '+f.name)
    b.onclick=()=>{
      active.files.splice(i,1)
      $('#file-notice').textContent=msg.textContent=''
      showFiles()
    }
    li.append(b)
    target.append(li)
  })
}
function attach(files){
  const notes=[]
  for(const f of files){
    if(!f.size||f.size>50*1024*1024||!/[.](pdf|dwg|dxf|step|stp|jpg|jpeg|png)$/i.test(f.name)){
      notes.push('Не добавлен '+f.name+'. Проверьте формат и размер.')
      continue
    }
    const i=active.files.findIndex(old=>old.name.toLowerCase()===f.name.toLowerCase())
    if(i!==-1){
      if(!confirm('«'+f.name+'» уже есть в списке. Заменить файл новой версией? Чтобы оставить обе, переименуйте второй файл.')){
        notes.push('Сохранена прежняя версия «'+f.name+'».')
        continue
      }
      active.files[i]=f
      notes.push('Заменён файл «'+f.name+'».')
    }else active.files.push(f)
  }
  msg.textContent=''
  $('#file-notice').textContent=notes.join(' ')
  showFiles()
}
$('#files').onchange=e=>{attach(e.target.files);e.target.value=''}
document.addEventListener('dragover',e=>{if(quote.open)e.preventDefault()})
document.addEventListener('drop',e=>{if(quote.open)e.preventDefault()})
drop.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$('#files').click()}}
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
drop.ondragleave=()=>drop.classList.remove('over')
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');attach(e.dataTransfer.files)}
$('#editDraft').onclick=()=>{review.hidden=true;form.hidden=false;$('#comment').focus()}
form.onsubmit=e=>{
  e.preventDefault()
  const value=name=>form.elements[name].value.trim()
  if(!active.files.length&&!value('comment')&&!active.message){
    msg.textContent='Приложите файл или опишите задачу.'
    $('#comment').focus()
    return
  }
  draft.textContent=['Добрый день! Прошу рассмотреть запрос.',active.message,
    value('count')&&'Количество — '+value('count')+' шт.',value('comment'),
    active.files.length?'Вложения\n'+active.files.map(f=>'• '+f.name).join('\n'):'',
    value('phone')&&'Телефон — '+value('phone'),value('email')&&'Почта — '+value('email')
  ].filter(Boolean).join('\n')
  const url='mailto:mrm_530@mail.ru?subject='+encodeURIComponent(active.subject)+'&body='+encodeURIComponent(draft.textContent)
  mail.href=url.length<=1900?url:url.split('&body=')[0]
  mail.textContent=url.length<=1900?'Открыть почту без вложений':'Открыть пустое письмо'
  const big=active.files.reduce((sum,f)=>sum+f.size,0)>50*1024*1024
  $('#eml').hidden=!active.files.length||big
  $('#eml-info').textContent=''
  review.querySelector('.fine').textContent=[
    big?'Вложения больше 50 МБ суммарно. Согласуйте способ передачи с предприятием.':active.files.length?'Откройте скачанный EML в совместимой почтовой программе. Проверьте размер и вложения перед отправкой. При переходе по почтовой ссылке прикрепите файлы вручную.':'Отправьте запрос в почтовой программе.',
    url.length>1900?'Для почтовой ссылки текст слишком длинный. Скопируйте его из черновика.':'',
    'Сайт ничего не отправляет.'
  ].join(' ')
  form.hidden=true
  review.hidden=false
  quote.scrollTop=0
  review.tabIndex=-1;review.focus({preventScroll:true})
}
function download(blob,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#saveDraft').onclick=()=>download(new Blob(['\ufeff'+draft.textContent],{type:'text/plain;charset=utf-8'}),'MRM-request.txt')
// Кратные 57 байтам блоки дают строки MIME по 76 символов.
function encodePart(bytes){
  const chunks=[]
  for(let i=0;i<bytes.length;i+=57000){
    const block=btoa(String.fromCharCode(...bytes.subarray(i,i+57000)))
    chunks.push(block.match(/.{1,76}/g).join('\r\n')+'\r\n')
  }
  return new Blob(chunks)
}
$('#eml').onclick=async()=>{
  const item=active, files=[...item.files], body=draft.textContent
  const button=$('#eml'), status=$('#eml-info')
  button.disabled=true
  status.textContent='Готовим файл…'
  try{
    const utf=new TextEncoder()
    const boundary='mrm_'+Date.now()
    const subject=btoa(String.fromCharCode(...utf.encode(item.subject)))
    const parts=['X-Unsent: 1\r\nTo: mrm_530@mail.ru\r\nSubject: =?UTF-8?B?'+subject+'?=\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="'+boundary+'"\r\n\r\n',
      '--'+boundary+'\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n',encodePart(utf.encode(body.replace(/\n/g,'\r\n')))]
    for(const f of files){
      const name=encodeURIComponent(f.name).replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16))
      parts.push('--'+boundary+'\r\nContent-Type: application/octet-stream\r\nContent-Disposition: attachment; filename*=UTF-8\'\''+name+'\r\nContent-Transfer-Encoding: base64\r\n\r\n',encodePart(new Uint8Array(await f.arrayBuffer())))
    }
    parts.push('--'+boundary+'--\r\n')
    if(item===active&&quote.open&&!review.hidden&&body===draft.textContent){
      download(new Blob(parts,{type:'message/rfc822'}),'MRM-request.eml')
      status.textContent='Письмо подготовлено. Проверьте вложения в почтовой программе.'
    }
  }catch{status.textContent='Не удалось собрать письмо. Скачайте текст и добавьте вложения вручную.'}
  finally{button.disabled=false}
}

const slides=[
['Машиностроение<br>и металлообработка','Выпускаем самоходные платформы, подъёмники и промышленное оборудование. Изготавливаем детали и узлы по вашим чертежам.','Наша продукция','#products'],
['Детали и узлы<br>по чертежам','Точим валы, фрезеруем корпуса, обрабатываем кольца и фланцы. Принимаем заказы на единичные детали и серии.','Станочный парк','#plant'],
['Сварные рамы<br>и конструкции','Изготавливаем основания машин и сборочные стенды. После сварки обрабатываем опорные поверхности и посадочные места.','Наша продукция','#products']]
let slide=0
function showSlide(n){
slide=(n+3)%3
$('#counter').textContent='0'+(slide+1)+' / 03'
const [title,desc,action,link]=slides[slide]
all('.wall img').forEach((el,i)=>el.classList.toggle('live',i===slide))
all('.tabs button').forEach((el,i)=>{el.classList.toggle('on',i===slide);el.setAttribute('aria-pressed',String(i===slide))})
$('#headline').innerHTML='<h1>'+title+'<span>.</span></h1><p>'+desc+'</p>'
$('#discover').textContent=action;$('#discover').href=link
enter($('#headline'))
}
$('#discover').onclick=e=>{e.preventDefault();$(slides[slide][3]).scrollIntoView({behavior:reduce.matches?'instant':'smooth'})}
$('#advance').onclick=()=>showSlide(slide+1)
$('#prev').onclick=()=>showSlide(slide-1)
all('.tabs button').forEach((b,i)=>b.onclick=()=>showSlide(i))
let sx,sy
$('.cover').addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true})
$('.cover').addEventListener('touchend',e=>{const x=sx-e.changedTouches[0].clientX;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(sy-e.changedTouches[0].clientY))showSlide(slide+Math.sign(x))},{passive:true})
function sticky(){document.querySelector('header').classList.toggle('scroll',scrollY>45)}
addEventListener('scroll',sticky,{passive:true});sticky()
const offers=[
['carrier','Гусеничные платформы','Транспортная техника','Самоходная платформа на гусеничном ходу с открытой грузовой площадкой. На ней можно разместить оборудование и закрепить груз для перевозки.','Опишите назначение платформы и укажите, какие габариты, комплектность и количество машин нужно обсудить.'],
['lift','Вагонные подъёмники','Доступная среда','Выпускаем подъёмники для посадки и высадки пассажиров, пользующихся креслом-коляской, в том числе для вагонов РЖД. В транспортном положении платформа складывается в тамбуре.','Укажите тип вагона и пришлите компоновочный чертёж тамбура с размерами дверного проёма и местами крепления.'],
['base','Нестандартное оборудование','Промышленная оснастка','Изготавливаем сварные рамы и основания машин, измерительные и сборочные стенды, технологическую оснастку. Выполняем изготовление и ремонт литейных опок.','Приложите сборочный чертёж или техническое задание. Для рам укажите сечения профилей, швы, нагрузки и точность монтажных поверхностей.'],
['series','Сложные детали и узлы','Единичное и серийное производство','Изготавливаем корпусные детали, фланцы, валы, кронштейны и сборочные единицы. При переходе от образца к партии согласуем контрольные размеры и график выпуска.','К модели STEP приложите чертёж с допусками, шероховатостью и требованиями к термообработке. Для серии укажите количество изделий в партии и периодичность поставок.']]
offers.forEach(([img,name,type,desc,info])=>{
const el=document.createElement('button');el.className='product5';el.innerHTML='<img loading="lazy" src="v5/'+img+'.webp" alt=""><span class="label"><small>'+type+'</small><b>'+name+'</b></span><span class="circle">'+icon('plus')+'</span>'
el.onclick=()=>{
$('#detailBody').innerHTML='<img src="v5/'+img+'.webp" alt="'+name+'"><div class="prose"><small class="fine">Иллюстрация · '+type+'</small><h2>'+name+'</h2><p>'+desc+'</p><h3>Что указать в заявке</h3><p>'+info+'</p><div class="actions"><button class="btn hot">Обсудить задачу</button></div></div>'
details.setAttribute('aria-label',name);details.showModal();details.scrollTop=0;$('#detailBody button').onclick=()=>{details.close();openForm(name)}
}
$('#catalog').append(el)
})
$('#copy').onclick=async()=>{
let card=$('#company p').textContent+'\n'+all('#company dt').map(t=>t.textContent+': '+t.nextElementSibling.textContent).join('\n')+'\n+7 (812) 647-65-07\nmrm_530@mail.ru'
try{await navigator.clipboard.writeText(card);$('#copied').textContent='Реквизиты скопированы'}catch(e){let r=document.createRange();r.selectNodeContents($('#company'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);$('#copied').textContent='Текст выделен. Выберите «Скопировать».'}
}
const reveal=new IntersectionObserver(entries=>{for(let entry of entries)if(entry.isIntersecting){enter(entry.target);reveal.unobserve(entry.target)}},{rootMargin:'0px 0px -3% 0px'})
all('.product5,.story,.worksGrid').forEach(el=>reveal.observe(el))


showSlide(0)
