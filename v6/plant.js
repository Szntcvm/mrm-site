'use strict'
;(() => {
// Размеры в мм. Только limits участвуют в проверке. Размеры стола и
// планшайбы не задают допустимые габариты изделия.
const equipment = {
  carousel: {group:'Точение', name:'Токарно-карусельная обработка', shape:0,
    limits:[2500,1600], label:'Диаметр и высота детали',
    desc:'Крупные кольца и фланцы. Три универсальных станка с планшайбами Ø1 000, 1 600 и 2 250 мм. Отдельно есть двухстоечный станок с ЧПУ и планшайбой Ø2 100 мм.'},
  turning: {group:'Точение', name:'Точение с ЧПУ', shape:1,
    limits:[800,2000], label:'Диаметр и длина детали',
    desc:'Четыре станка для валов, осей и втулок. Для длинного вала важны диаметр по ступеням и способ поджатия.'},
  combined: {group:'Точение', name:'Токарно-фрезерная обработка', shape:1,
    limits:[500,1500], label:'Диаметр и длина детали',
    desc:'Три станка с ЧПУ. Для деталей вращения с лысками, пазами и поперечными отверстиями. Число установов определяем по чертежу.'},
  manual: {group:'Точение', name:'Универсальное точение', shape:1,
    spec:'7 станков',label:'Габариты уточняются по модели',
    desc:'Токарно-винторезные станки 16К20, 16К25, ФТ11Ф1, РТ21003, 1М63, 165 и DMTG/KC63E. Уточните диаметр над суппортом и длину между центрами.'},
  mill: {group:'Фрезерование',name:'Вертикальное фрезерование',shape:2,
    limits:[1650,890,785],label:'Справочные размеры по данным МРМ',
    desc:'Семь центров с ЧПУ и четвёртой осью. Обработка плоскостей, карманов и отверстий с разных сторон. Доступный габарит зависит от ориентации, оснастки и вылета инструмента.'},
  horizontal: {group:'Фрезерование',name:'Горизонтальное фрезерование',shape:2,
    spec:'630 мм',label:'Размер стола',
    desc:'Обработка боковых поверхностей корпусных деталей. Заявленный диаметр до 1 500 мм. Поворот и крепление заготовки проверяем отдельно.'},
  plain: {group:'Фрезерование',name:'Универсальное фрезерование',shape:2,
    spec:'6 станков',label:'Горизонтальные и вертикальные',
    desc:'Плоскости, уступы и пазы. Для подбора оснастки нужны размеры и расположение базовых поверхностей.'},
  boring: {group:'Отверстия',name:'Горизонтальная расточка',shape:2,
    spec:'2 станка',label:'Параметры по чертежу',
    desc:'Посадочные места в корпусах. Укажите глубину отверстий, диаметры, межосевые расстояния и допуски соосности.'},
  drill: {group:'Отверстия',name:'Радиальное сверление',shape:2,
    spec:'По чертежу',label:'Диаметр и глубина отверстий',
    desc:'Сверление отверстий в плитах, фланцах и корпусах. Укажите схему отверстий и требования к резьбам.'},
  edm: {group:'Резка и сварка',name:'Электроэрозионная резка',shape:3,
    limits:[550],label:'Предельная толщина реза',
    desc:'Четыре станка с ЧПУ для сквозных контуров в электропроводных материалах. Стол 660 × 1 040 мм. Возможность закрепления проверяется отдельно.'},
  saw: {group:'Резка и сварка',name:'Пильная резка',shape:1,
    spec:'По сечению',label:'Ленточнопильные и отрезные станки',
    desc:'Раскрой проката на заготовки. Нужны профиль, размер сечения, длина отрезка и припуск.'},
  weld: {group:'Резка и сварка',name:'Сварка металлоконструкций',shape:4,
    spec:'Kemppi',label:'Рамы, стенды и основания',
    desc:'Сварка углеродистой, конструкционной, нержавеющей и жаропрочной стали. Укажите требования к швам, контролю и обработке после сварки.'},
  grind: {group:'Шлифование',name:'Плоское шлифование',shape:2,
    spec:'По чертежу',label:'Плоскошлифовальный станок',
    desc:'Обработка плоских поверхностей. Для расчёта уточните твёрдость, припуск, допуск плоскостности и шероховатость.'}
}
const mm = n => n.toLocaleString('ru-RU',{maximumFractionDigits:3})
function specification(m) {
  if (!m.limits) return m.spec
  return (m.limits.length===2?'Ø ':'') + m.limits.map(mm).join(' × ')+' мм'
}
function diagram(k){
let ring=(x,y,w,h)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"/>'
let shapes=[
ring(224,90,137,52)+ring(224,90,89,32)+ring(224,105,89,32).replace('<ellipse','<ellipse opacity=".32"')+'<path d="M87 90v121a137 52 0 0 0 274 0V90M87 111a137 52 0 0 0 274 0M87 193a137 52 0 0 0 274 0"/>'+Array.from({length:16},(_,i)=>ring(224+112*Math.sin(Math.PI*i/8),90+42*Math.cos(Math.PI*i/8),7,3)).join(''),
'<g transform="rotate(-18 230 150)">'+ring(84,150,28,44)+ring(84,150,11,17)+'<path d="M84 106h75M84 194h75M160 89H281a39 61 0 0 1 0 122H160M280 106h93a28 44 0 0 1 0 88h-93M196 89a39 61 0 0 1 0 122"/>'+ring(160,150,39,61)+ring(281,150,39,61)+'</g>',
'<path d="M65 136 190 58 391 108 262 190ZM65 136v56l197 52 129-82v-54M262 190v54M65 149l197 53 129-83"/>'+ring(227,124,69,32)+ring(227,124,55,23)+ring(116,131,12,6)+ring(339,113,12,6)+ring(252,166,12,6)+ring(198,81,12,6),
'<path d="M82 153 197 91 366 134 251 210ZM82 153v38l169 59 115-76v-40M251 210v40M154 151l48-28 76 17-44 32ZM230 40v77M217 34h26v29h-26zM227 187v97"/><path stroke="#ff5c22" d="M230 63v94"/>',
'<path d="M78 159 207 88 391 145 267 227ZM78 159v27l189 68 124-82v-27M267 227v27M138 173V97l90-55v80zM228 42l84 25v79l-84-24M138 173l78 20 96-47M138 97l78 21 96-51M216 118v75"/><path stroke="#ff5c22" d="M138 173l78 20 96-47"/>']
$('#diagram').innerHTML='<g fill="none" stroke="#c6d1de" stroke-width="1.55">'+shapes[k]+'</g><g stroke="#ff6126" stroke-width="1.3"><path d="M43 40V266M38 40h10m-10 226h10M65 284h330M65 279v10m330-10v10"/><path d="M47 40h67M47 266h134" stroke-dasharray="3 5"/></g>'
}
const ids=Object.keys(equipment)
const filters=['Все',...new Set(Object.values(equipment).map(m=>m.group))]
let selected=ids[0]
function display(id){
  selected=id
  const m=equipment[id]
  all('.machines [data-machine]').forEach(b=>{
    const active=b.dataset.machine===id
    b.setAttribute('aria-expanded',active)
    b.nextElementSibling.hidden=!active
  })
  $('#machine-name').textContent=m.name
  $('#size').textContent=specification(m)
  $('#spec').textContent=m.label
  $('#diagram').setAttribute('aria-label','Пример детали для операции «'+m.name+'». Без масштаба.')
  diagram(m.shape)
}
function filter(group,id){
  all('.work-filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group))
  for(const key of ids) $('#unit-'+key).hidden=group!=='Все'&&equipment[key].group!==group
  display(id||ids.find(key=>!$('#unit-'+key).hidden))
}
for(const group of filters){
  const b=document.createElement('button')
  b.dataset.group=group
  b.textContent=group
  b.onclick=()=>filter(group)
  $('.work-filters').append(b)
}
for(const id of ids){
  const m=equipment[id], row=document.createElement('div')
  row.id='unit-'+id
  row.innerHTML='<button data-machine="'+id+'" aria-controls="info-'+id+'">'+m.name+icon('plus')+'</button>'+
    '<div id="info-'+id+'"><strong>'+specification(m)+' · '+m.label+'</strong><p>'+m.desc+'</p>'+
    (id==='turning'?'<a href="machining.html">'+icon('play')+' Обработка вала в 3D</a>':'')+
    '<button class="unit-ask">Обсудить операцию →</button></div>'
  row.firstElementChild.onclick=()=>{
    if(row.firstElementChild.getAttribute('aria-expanded')==='true'){
      row.firstElementChild.setAttribute('aria-expanded','false')
      row.lastElementChild.hidden=true
    }else{
      display(id)
      if(row.getBoundingClientRect().top<document.querySelector('header').offsetHeight)
        row.scrollIntoView({block:'start'})
    }
  }
  row.querySelector('.unit-ask').onclick=()=>requestMachine(id)
  $('.machines').append(row)
}
filter('Все')
const picker=$('#picker'),catalog=$('#equipment')
function switchMode(fit){
  picker.hidden=!fit
  catalog.hidden=fit
  $('#show-picker').setAttribute('aria-pressed',fit)
  $('#show-equipment').setAttribute('aria-pressed',!fit)
}
$('#show-picker').onclick=()=>switchMode(true)
$('#show-equipment').onclick=()=>switchMode(false)
function requestMachine(id){
  const name=equipment[id].name
  openForm('',{key:'operation:'+id,title:name,intent:'advice',message:'Интересует операция «'+name+'».'})
}
$('#machine-ask').onclick=()=>requestMachine(selected)

const profiles={
  ring:{name:'Кольцо или фланец',machine:'carousel',dims:['Наружный Ø','Высота'],tip:'Укажите внутренний диаметр, массу и требования к биению.'},
  shaft:{name:'Вал или втулка',machine:'turning',dims:['Наибольший Ø','Длина'],tip:'Отметьте посадки, термообработку и допуски биения.'},
  slots:{name:'Вал с пазами или лысками',machine:'combined',dims:['Наибольший Ø','Длина'],tip:'Укажите размеры пазов и их расположение относительно оси.'},
  body:{name:'Корпус или плита',machine:'mill',dims:['Длина','Ширина','Высота'],tip:'Приложите чертёж с базами, посадками и допусками расположения отверстий.'},
  contour:{name:'Сквозной фигурный контур',machine:'edm',dims:['Толщина реза'],tip:'Потребуются габариты заготовки, контур, допуски и подтверждение электропроводности.'},
  frame:{name:'Сварная рама',machine:'weld',dims:['Длина','Ширина','Высота'],tip:'Укажите сечения профилей, швы, требования к контролю и обработке после сварки.'}
}
const kind=$('#kind'), fitForm=$('#fit-form')
for(const [id,p] of Object.entries(profiles))kind.add(new Option(p.name,id))
const current=()=>profiles[kind.value]
const fields=$('#fit-fields'), toggleFit=$('#toggle-fit')
toggleFit.onclick=()=>{
  const expand=fields.hidden
  fields.hidden=fields.disabled=!expand
  picker.classList.toggle('compact',!expand)
  toggleFit.setAttribute('aria-expanded',String(expand))
  toggleFit.textContent=expand?'Свернуть параметры':'Подобрать обработку'
  toggleFit.classList.toggle('hot',!expand)
  if(expand && matchMedia('(max-width:940px)').matches){
    toggleFit.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
  }
}
let result=null
function clearResult(){
  result=null
  $('#fit-output').removeAttribute('data-state')
  $('#fit-status').textContent='Предварительный подбор'
  $('#fit-title').textContent='Проверим размеры и материал'
  $('#fit-mass').textContent=''
  $('#fit-model').textContent=''
  $('#fit-notes').open=false
  $('#fit-readout').textContent=''
  $('#fit-limits').replaceChildren()
  $('#fit-reason').textContent='Введите размеры в миллиметрах. Проверим их по опубликованным параметрам оборудования.'
  $('#fit-tip').textContent=current().tip
  $('#fit-ask').hidden=$('#fit-more').hidden=true
}
const grades={
  'Сталь':['Ст3','20','35','45','40Х','09Г2С','30ХГСА'],
  'Нержавеющая сталь':['12Х18Н10Т','08Х18Н10','03Х17Н14М3'],
  'Чугун':['СЧ20','СЧ25','ВЧ50'],
  'Алюминиевый сплав':['АМг5','АМг6','Д16','В95'],
  'Латунь':['Л63','ЛС59-1']
}
const density={'Сталь':7850,'Нержавеющая сталь':7900,'Чугун':7200,'Алюминиевый сплав':2700,'Латунь':8500}
const alloy=$('#alloy'),grade=$('#grade'),stock=$('#stock')
function gradeMode(){
  const custom=grade.value==='other'
  $('#other-grade').hidden=!custom
  $('#custom-grade').required=custom
  if(!custom)$('#custom-grade').value=''
  $('#conduct-label').hidden=kind.value!=='contour'||!!grades[alloy.value]&&!custom
}
function resetGrades(){
  grade.replaceChildren(new Option('Уточнить',''))
  for(const name of grades[alloy.value]||[])grade.add(new Option(name,name))
  if(alloy.value)grade.add(new Option('Другая марка','other'))
  grade.disabled=!alloy.value
  if(alloy.value==='Другой материал')grade.value='other'
  $('#custom-grade').value=''
  $('#conduct').value=''
  gradeMode()
}
alloy.onchange=resetGrades
grade.onchange=gradeMode
function addField(parent,name,key,required=false){
  const label=document.createElement('label')
  label.textContent=name
  const input=document.createElement('input')
  input.required=required
  input.id=key
  input.inputMode='decimal'
  input.maxLength=13
  input.placeholder=required?'мм':'Необязательно'
  label.append(input)
  $(parent).append(label)
}
function dimensions(){
  for(const id of ['#dimensions','#geometry','#stock-fields'])$(id).replaceChildren()
  const profile=current(),type=kind.value
  profile.dims.forEach((name,i)=>addField('#dimensions',name,'dim'+i,true))
  $('#geometry').hidden=!['ring','shaft','slots'].includes(type)
  if(!$('#geometry').hidden){
    addField('#geometry','Ø отверстия, мм','bore')
    $('#bore').placeholder='0 — без отверстия'
    $('#bore').title='Сквозное осевое отверстие. Если диаметр неизвестен, оставьте поле пустым.'
  }
  if(type==='shaft'||type==='slots'){
    addField('#geometry','Мин. Ø шейки, мм','neck')
    addField('#geometry','Пролёт опор, мм','span')
  }
  stock.open=false
  stock.hidden=['frame','contour'].includes(type)
  if(!stock.hidden){
    profile.dims.forEach((name,i)=>addField('#stock-fields',name+', мм','stock'+i))
    if(!$('#geometry').hidden)addField('#stock-fields','Ø отверстия, мм','stock-bore')
  }
  $('#conduct').value=''
  gradeMode()
  $('#dim-title').textContent=type==='contour'?'Размер по направлению реза, мм':'Размеры готовой детали, мм'
  clearResult()
}
kind.onchange=dimensions
fitForm.oninput=()=>{
  $('#fit-warning').textContent=''
  if(result)clearResult()
}
fitForm.onreset=()=>setTimeout(()=>{
  $('#fit-warning').textContent=''
  resetGrades()
  dimensions()
},0)
resetGrades()
dimensions()

function invalid(node,text){
  if(stock.contains(node))stock.open=true
  $('#fit-warning').textContent=text
  node.focus()
  throw new RangeError(text)
}
function size(id,allowZero=false){
  const field=$('#'+id)
  if(!field||(!field.value.trim()&&!field.required))return null
  const v=field.value.trim().replace(',','.')
  if(!/^\d{1,9}(?:\.\d{1,3})?$/.test(v)||(!allowZero&&Number(v)===0))
    invalid(field,'Укажите размер в мм больше нуля, до трёх знаков после запятой.')
  return Number(v)
}
function geometry(profile){
  const values=profile.dims.map((_,i)=>size('dim'+i))
  const bore=size('bore',true),neck=size('neck'),span=size('span')
  if(bore>=values[0])invalid($('#bore'),'Внутренний диаметр должен быть меньше наружного.')
  if(neck!==null&&(neck>values[0]||neck<=bore))invalid($('#neck'),'Диаметр шейки должен быть больше отверстия и не больше наружного диаметра.')
  if(span>values[1])invalid($('#span'),'Пролёт опор больше длины детали. Проверьте размер.')
  const blank=profile.dims.map((_,i)=>size('stock'+i))
  const hole=size('stock-bore',true)
  const supplied=blank.some(x=>x!==null)||hole!==null
  if(supplied){
    blank.forEach((x,i)=>{
      if(x===null||x<values[i])invalid($('#stock'+i),'Заполните все наружные размеры заготовки. Они не могут быть меньше соответствующих размеров детали.')
    })
    if(hole>0&&bore===null)invalid($('#bore'),'Заготовка полая. Укажите диаметр сквозного отверстия готовой детали или выберите сплошную заготовку.')
    if(hole>0&&bore===0)invalid($('#stock-bore'),'Для сплошной детали нужна заготовка без отверстия.')
    if(hole>=blank[0]||bore!==null&&hole>bore)
      invalid($('#stock-bore'),'Проверьте отверстие заготовки. Оно должно быть меньше её диаметра и не больше готового отверстия.')
  }
  return {values,bore,neck,span,supplied,raw:supplied?blank:values,hole:supplied?hole:bore}
}
function massNote(g,type,rho,lot){
  $('#fit-model').textContent=''
  if(!rho||type==='frame'||type==='contour')return ''
  const [a,b,c]=g.raw, block=type==='body'
  const volume=block?a*b*c:Math.PI*(a*a-(g.hole||0)**2)*b/4
  const kg=volume*rho/1e9
  const model=block?'параллелепипед':g.hole?'полый цилиндр':'сплошной цилиндр'
  const weight=v=>v<0.001?'< 0,001 кг':'≈ '+v.toLocaleString('ru-RU',{maximumFractionDigits:v<1?3:1})+' кг'
  $('#fit-model').textContent='Модель — '+model+', плотность ≈ '+mm(rho)+' кг/м³. Пазы и уступы не вычитаются.'+
    (!block&&g.hole===null?' Неуказанное отверстие в расчёте не учитывается.':'')+
    (g.supplied?'':' Припуски не учтены.')
  return (g.supplied?'Заготовка':'По габаритам детали')+' · '+weight(kg)+' за штуку'+
    (lot>1?' · '+weight(kg*lot)+' за '+mm(lot)+' шт.':'')
}
function assess(profile,g,known,conduct){
  let id=profile.machine
  const v=g.raw.slice(),names=profile.dims.slice()
  const compare=id==='carousel'&&v.every((x,i)=>x<=equipment.turning.limits[i])
  if(compare)id='turning'
  const m=equipment[id]
  let state='review',status='Нужна проверка технолога',reason=''
  const notes=[]
  if(compare)notes.push('Сравним обычное и карусельное точение по диаметру, толщине и способу зажима.')
  if(id==='weld'){
    const steel=['Сталь','Нержавеющая сталь'].includes(alloy.value)&&known
    status=steel?'Проверка по чертежу':'Уточните свариваемость'
    reason=steel?'Габариты проверим с учётом оснастки, сборки и транспортировки.':'Для рам заявлена сварка сталей. Согласуйте материал и способ соединения.'
  }else if(id==='edm'&&conduct!=='yes'){
    id=null
    status=conduct==='no'?'Электроэрозия не подходит':'Уточните электропроводность'
    reason='Для электроэрозии нужен электропроводный материал. Рассмотрим другой способ получения контура по чертежу.'
  }else{
    const fits=arr=>arr.every((x,i)=>x<=m.limits[i])
    const turned=[v[1],v[0],v[2]]
    if(id==='mill'&&!fits(v)&&fits(turned)){
      ;[v[0],v[1]]=[v[1],v[0]]
      ;[names[0],names[1]]=[names[1],names[0]]
      notes.push('Габариты сопоставлены с ходами станка после поворота на 90° в плоскости стола.')
    }
    const over=v.flatMap((x,i)=>x>m.limits[i]?[names[i]+' '+mm(x)+' мм при ориентире '+mm(m.limits[i])+' мм']:[])
    if(over.length){
      state='over'
      status='Выше справочного предела'
      reason=over.join('. ')+'. Нужна проверка другого маршрута.'
      if(id==='combined'&&v.every((x,i)=>x<=equipment.turning.limits[i]))
        notes.push('Возможный вариант — точение с ЧПУ и отдельное фрезерование пазов.')
    }else if(v.some((x,i)=>x===m.limits[i])){
      status='Достигнут справочный предел'
      reason='Запас по одному или нескольким размерам отсутствует. Совместимость предельных размеров проверяется отдельно.'
    }else if(id==='mill'){
      status='Габариты в справочном диапазоне'
      reason='Нужно проверить место под крепления и вылет инструмента.'
    }else if(id==='edm'){
      status='Толщина в пределах диапазона'
      reason='Стол 660 × 1 040 мм. Размещение и закрепление заготовки проверит технолог.'
    }else{
      status='Проверены только габариты'
      reason='Нужна проверка массы, припусков и способа закрепления.'
    }
    if(profile.machine==='turning'||id==='combined'){
      const ratio=(g.span||g.values[1])/(g.neck||g.values[0])
      notes.push((g.span?'Пролёт':'Длина')+' / '+(g.neck?'минимальный Ø':'максимальный Ø')+' ≈ '+mm(ratio)+'. Жёсткость и необходимость опор оцениваются по чертежу.')
      if(ratio>=10&&v.every((x,i)=>x<m.limits[i]))status='Проверьте жёсткость вала'
    }
    if(!known)notes.push('Марку и обрабатываемость нужно согласовать.')
  }
  return {id,status,state,reason:[reason,...notes].join(' '),v,names}
}
function run(){
  const p=current(),g=geometry(p),lot=$('#lot').value
  const custom=grade.value==='other',name=custom?$('#custom-grade').value.trim():grade.value
  if(custom&&!name)invalid($('#custom-grade'),'Введите обозначение материала.')
  if(custom&&grades[alloy.value]){
    const match=Object.keys(grades).find(k=>grades[k].some(x=>x.toUpperCase()===name.toUpperCase()))
    if(match&&match!==alloy.value)invalid($('#custom-grade'),'Эта марка относится к группе «'+match+'». Измените материал.')
  }
  const known=!!grades[alloy.value]&&!custom
  const material=[alloy.value==='Другой материал'?'':alloy.value,name].filter(Boolean).join(' · ')
  const a=assess(p,g,known,known?'yes':$('#conduct').value)
  const m=equipment[a.id]
  const limits=$('#fit-limits')
  limits.replaceChildren()
  if(m?.limits){
    const header=document.createElement('small')
    header.textContent=(g.supplied?'Заготовка':'Деталь')+' / справочный предел'
    limits.append(header)
    m.limits.forEach((max,i)=>{
      const line=document.createElement('div')
      const ratio=a.v[i]/max
      line.className=ratio>1?'beyond':ratio===1?'boundary':''
      const label=document.createElement('span')
      label.textContent=a.names[i]
      const value=document.createElement('span')
      value.textContent=mm(a.v[i])+' / '+mm(max)+' мм'+(ratio>1?' · превышение':'')
      const bar=document.createElement('i')
      bar.style.setProperty('--ratio',Math.min(1,ratio))
      line.append(label,value,bar)
      limits.append(line)
    })
  }
  const describe=(v,hole)=>v.map((x,i)=>p.dims[i]+' '+mm(x)+' мм').join(', ')+(hole===null?'':hole===0?', без отверстия':', отверстие Ø'+mm(hole)+' мм')
  const info=[p.name+' — '+describe(g.values,g.bore)]
  if(g.neck)info.push('Минимальный Ø '+mm(g.neck)+' мм')
  if(g.span)info.push('Пролёт опор '+mm(g.span)+' мм')
  if(g.supplied)info.push('Заготовка с припусками — '+describe(g.raw,g.hole))
  const mass=massNote(g,kind.value,known?density[alloy.value]:0,Number(lot))
  const title=m?m.name:'Подбор способа резки'
  const message=info.join('\n')
  result={key:JSON.stringify([message,material,lot]),title:p.name+' · '+g.values.map(mm).join(' × '),material,count:lot,message,hasDimensions:true,machine:a.id}
  const out=$('#fit-output')
  out.dataset.state=a.state
  $('#fit-status').textContent=a.status
  $('#fit-title').textContent=title
  $('#fit-readout').textContent=info.join('\n')+'\n'+(material||'Материал уточняется')+' · '+lot+' шт.'
  $('#fit-notes').open=false
  $('#fit-mass').textContent=mass
  $('#fit-reason').textContent=a.reason
  $('#fit-tip').textContent=p.tip+(Number(lot)>1?' Для партии укажите график поставки.':'')
  $('#fit-ask').hidden=false
  $('#fit-more').hidden=!m
  out.focus({preventScroll:true})
  out.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
}
fitForm.onsubmit=e=>{
  e.preventDefault()
  try{run()}catch(err){if(!(err instanceof RangeError))throw err}
}
$('#fit-more').onclick=()=>{
  const id=result.machine
  switchMode(false)
  filter(equipment[id].group,id)
  $('#plant').scrollIntoView()
  $('#show-equipment').focus({preventScroll:true})
}
$('#fit-ask').onclick=()=>{if(result)openForm('',result)}
})()
