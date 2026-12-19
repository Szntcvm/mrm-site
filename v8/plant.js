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
    (id==='turning'?'<a href="#example">'+icon('play')+' Обработка вала в 3D</a>':'')+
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
function requestMachine(id){
  const name=equipment[id].name
  openForm('',{key:'operation:'+id,title:name,intent:'advice',message:'Интересует операция «'+name+'».'})
}
$('#machine-ask').onclick=()=>requestMachine(selected)

})()
