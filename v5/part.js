const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px), (max-height:550px)')
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>'
function enter(el){if(!reduce.matches)el.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:420,easing:'ease-out'})}
const menu=$('#menu')
function toggle(on){menu.classList.toggle('open',on);$('#burger').setAttribute('aria-expanded',on)}
$('#burger').onclick=()=>toggle(!menu.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);showFeature(false)}})
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))toggle(false);if(!e.target.closest('.product'))showFeature(false)})
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();$(a.getAttribute('href')).scrollIntoView({behavior:reduce.matches?'instant':'smooth'})})
const products=[
['shaft','Вал приводной ВП-120','Сталь 45 · Точение и фрезерование','Шпоночный паз','В паз входит шпонка, которая передаёт крутящий момент от вала к ступице. На чертеже важны ширина, глубина и положение паза.',21,25,22,59],
['body','Корпус редуктора КР-40','Фрезерование и расточка','Посадочное отверстие','В это отверстие устанавливают подшипник. При расчёте учитываем посадку, межосевое расстояние и положение отверстия относительно основания.',22,12,54,46],
['flange','Фланец','Точение и сверление','Крепёжные отверстия','Число отверстий и диаметр окружности, на которой они расположены, должны совпадать с ответной деталью.',23,10,28,23]]
let item=0
function showFeature(open){$('#feature').hidden=!open;$('#hotspot').setAttribute('aria-expanded',open);if(open)enter($('#feature'))}
$('#hotspot').onclick=()=>showFeature($('#feature').hidden)
function part(i){
item=(i+3)%3;let [key,name,detail,label,info,x,y,a,b]=products[item]
showFeature(false)
const obj=$('.product'),img=$('#photo')
obj.classList.toggle('extra',item!==0)
img.alt=name;img.src='media/'+key+'.webp'
obj.style.setProperty('--x',x+'%');obj.style.setProperty('--y',y+'%')
$('.leader path').setAttribute('d','M'+x+' '+y+' V'+(Math.max(y+2,b-Math.abs(a-x)*.63-4))+' L'+a+' '+b)
$('.leader circle').setAttribute('cx',a);$('.leader circle').setAttribute('cy',b)
$('#hotspot span').textContent=label;$('#feature').textContent=info
$('#prodName').textContent=name;$('#prodInfo').textContent=detail
$('#counter').textContent='0'+(item+1);$('.digits').style.setProperty('--progress',((item+1)*100/3)+'%')
$("#watch").innerHTML=icon("play")+(item?"Вал в 3D":"Смотреть в 3D");enter(img);enter($('.caption'));enter($('.leader'))
}
part(0)
$('#prev').onclick=()=>part(item-1);$('#nextPart').onclick=()=>part(item+1)
let startX
$('.product').addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true})
$('.product').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>55)part(item-Math.sign(dx))})
const services=[
['turn','Токарная обработка','Валы, втулки, фланцы','Вращение заготовки позволяет обрабатывать несколько диаметров от общей оси. Так получают шейки вала, уступы, канавки и резьбы.','Для приводного вала ВП-120 из стали 45 маршрут включает черновое и чистовое точение. Под шлифование посадочных шеек оставляют припуск.','Диаметры и длины ступеней, поля допусков, требования к биению, шероховатость и твёрдость.'],
['mill','Фрезерная обработка','Корпуса, плиты, кронштейны','Фрезеруем базовые плоскости, карманы и пазы. Для корпусных деталей отдельно рассматриваем расточку посадочных отверстий.','В корпусе редуктора КР-40 положение подшипниковых гнёзд связано с плоскостью основания. На чертеже указывают базы и межосевые расстояния.','Чертёж с базами, глубина пазов и карманов, радиусы во внутренних углах и требования к взаимному расположению поверхностей.'],
['weld','Металлоконструкции','Сварные рамы, опоры, основания','Изготавливаем элементы по деталировке, собираем их по базовым размерам и свариваем. Если это указано в чертеже, монтажные места обрабатывают после сварки.','Для сварной рамы РВ-6 важно увязать габариты, диагонали и расположение монтажных отверстий.','Сборочный чертёж, спецификация, типы швов, требования к геометрии, покрытию и приёмке.']]
const details=$('#details')
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})})
services.forEach(([key,name,types,body,example,need],i)=>{
let card=document.createElement('button');card.className='service'
card.innerHTML='<img loading="lazy" src="media/'+key+'.webp" alt=""><span class="circle">'+icon('plus')+'</span><span class="legend">'+name+'<small>'+types+'</small></span>'
card.onclick=()=>{
$('#detailBody').innerHTML='<img src="media/'+(i===2?'frame':key)+'.webp" alt=""><div class="prose"><h2>'+name+'</h2><p>'+body+'</p><h3>Пример задачи</h3><p>'+example+'</p><h3>Что указать для расчёта</h3><p>'+need+'</p><button class="btn hot">Подготовить заявку</button></div>'
details.setAttribute('aria-label',name);details.showModal();details.scrollTop=0;$('#detailBody button').onclick=()=>{details.close();openForm(name)}
}
$('#cards').append(card)
})
function accordion(id,items){$(id).innerHTML=items.map(([t,b])=>'<details name="'+id.slice(1)+'"><summary>'+t+icon('plus')+'</summary><p>'+b+'</p></details>').join('')}
accordion('#checks',[
['Размеры и посадки','На шейках вала проверяем диаметры в нескольких сечениях. У шпоночного паза проверяем ширину, глубину и положение относительно торца.'],
['Биение и геометрия','При вращении вала относительно заданной базы индикатор показывает отклонение поверхности. Допустимое биение задаёт конструктор в чертеже.'],
['Твёрдость и шероховатость','После термообработки проверяют твёрдость и возможное коробление. Для шлифованных шеек отдельно оценивают шероховатость по требованиям чертежа.']])
accordion('#questions',[
['Можно начать с эскиза или фотографии?','Для предварительного обсуждения приложите эскиз с основными размерами, опишите назначение детали и укажите количество. Для изготовления потребуется согласовать рабочий чертёж и требования к приёмке.'],
['Достаточно ли одной 3D-модели?','STEP передаёт геометрию, но не всегда содержит посадки, шероховатость и требования к термообработке. Лучше приложить PDF с этими указаниями и сверить номера ревизий.'],
['От чего зависят цена и срок изготовления?','На расчёт влияют доступность заготовки, число установок, сложность формы и объём контроля. Для партии подготовительные работы распределяются между изделиями. Укажите тираж и дату, когда нужна первая поставка.'],
['Можно заказать одну деталь перед серией?','Да. В заявке разделите количество на пробную деталь и основную партию. Укажите, какие измерения нужно подтвердить перед запуском серии.'],
['Что приложить для сварной рамы?','Понадобятся сборочный чертёж, сведения о профиле и толщине стенок, обозначения сварных швов. Отдельно отметьте поверхности, которые нужно обработать после сварки.'],
['Как согласовать документы о качестве?','Перечислите нужные документы в заявке: например, сертификат материала или протокол измерений. Для протокола отметьте контролируемые размеры и объём выборки.']])
function openForm(){stopPlay();location.href='index.html#request-quote'}
all('[data-quote]').forEach(b=>b.onclick=()=>openForm())
const steps=[
[0,'Чертёж','Чертёж вала','Сначала определяем посадочные шейки, размеры ступеней и положение шпоночного паза. По ним выбираем заготовку и базы для обработки.','Сталь 45','Круг Ø130 мм'],
[.24,'Заготовка','Подготовка заготовки','Отрезаем круг с припуском на обработку. Подрезаем торцы и выполняем центровые отверстия для установки вала.','Два центра','Общая ось вращения'],
[.49,'Точение','Точение ступеней','Резец движется вдоль вращающегося вала. Если чертёж требует шлифования шеек, оставляем припуск.','После точения','Проверка диаметров и биения'],
[.73,'Паз','Фрезерование паза','Закрепляем вал по обработанной шейке и торцу. Концевая фреза выбирает паз под шпонку, которая передаёт крутящий момент.','Контроль паза','Ширина, глубина и положение'],
[1,'Контроль','Готовый вал','Проверяем биение и посадочные размеры. Если нужны термообработка и круглое шлифование шеек, отдельно согласуем исполнителя и контроль.','ВП-120','Пример технологического маршрута']]
const processBlock=$('#process'),stage=$('.sticky'),slider=$('#seek'),playBtn=$('#autoplay')
$('#stages').innerHTML=steps.map(s=>'<button>'+s[1]+'</button>').join('')
$('.studiohead').insertBefore(Object.assign(document.createElement('a'),{href:'shaft.mp4',className:'videoLink',textContent:'Видео'}),$('#enlarge'))
$('#enlarge').setAttribute('aria-label','Рассмотреть в 3D')
const movie=document.createElement('dialog')
movie.className='viewerDialog'
movie.setAttribute('aria-label','Видео обработки приводного вала')
movie.innerHTML='<div><button class="circle close" aria-label="Закрыть">'+icon('plus')+'</button><video controls playsinline muted preload="none" poster="media/cut.jpg" src="shaft.mp4"></video><p>ВП-120 · От чертежа до готового вала</p></div>'
document.body.append(movie)
const video=movie.querySelector('video')
movie.querySelector('button').onclick=()=>movie.close()
movie.onclose=()=>video.pause()
movie.onclick=e=>{if(e.target===movie)movie.close()}
function showMovie(e){e?.preventDefault();stopPlay();if(!movie.open)movie.showModal();video.play().catch(()=>{})}
$('.videoLink').onclick=showMovie
$('.fallback a').onclick=showMovie
let world,ready,raf,position=0,last=-1,playing=false,manual=false,queued=0
function paint(p){
p=Math.max(0,Math.min(1,p));position=p
let k=p<.15?0:p<.345?1:p<.65?2:p<.864?3:4
if(k!==last){
last=k;const step=steps[k];['#stepName','#stepDesc','#stepMetric','#stepHint'].forEach((id,i)=>$(id).textContent=step[i+2])
all('#stages button').forEach((b,i)=>{b.classList.toggle('chosen',k===i);b.setAttribute('aria-pressed',String(k===i))})
enter($('.stageText'))}
slider.value=p*1000;slider.style.setProperty('--pct',(100*p)+'%')
if(world)world.draw(p)
}
function init(){
if(!ready)ready=import('../machine.js').then(m=>{world=m.mount($('#canvas'),()=>{manual=true;stopPlay()});paint(position)}).catch(e=>{console.warn(e);$('.fallback').hidden=false;$('#canvas').hidden=true;$('#enlarge').hidden=true;$('.controls').style.visibility='hidden'})
return ready
}
function stopPlay(){cancelAnimationFrame(raf);playing=false;playBtn.innerHTML=icon('play');playBtn.setAttribute('aria-label','Воспроизвести')}
async function play(){
if(playing)return stopPlay()
manual=true;playing=true;playBtn.innerHTML=icon('pause');playBtn.setAttribute('aria-label','Пауза')
await init();if(!world){showMovie();return}if(!playing)return
let start=performance.now(),from=position>.98?0:position
function tick(t){if(!playing)return;paint(from+(t-start)/17500);if(position>=1)stopPlay();else raf=requestAnimationFrame(tick)}
raf=requestAnimationFrame(tick)}
function jump(p){stopPlay();manual=true;paint(p);init()
if(!mobile.matches&&!reduce.matches){let top=processBlock.getBoundingClientRect().top,h=$('.back').offsetHeight,range=processBlock.offsetHeight-stage.offsetHeight
if(top<h+3&&top>h-range-3)scrollBy(0,top-h+p*range)}}
playBtn.onclick=play
slider.oninput=()=>jump(slider.value/1000)
all('#stages button').forEach((b,i)=>b.onclick=()=>jump(steps[i][0]))
$('#watch').onclick=()=>{jump(0);processBlock.scrollIntoView({behavior:'instant'});play()}
$('#enlarge').onclick=()=>{jump(1);world?.inspect()}
new IntersectionObserver(es=>{if(es[0].isIntersecting)init()},{rootMargin:'500px'}).observe(processBlock)
function scrollUpdate(){
queued=0
const h=$('.back').offsetHeight,top=processBlock.getBoundingClientRect().top,range=processBlock.offsetHeight-stage.offsetHeight
if(top>innerHeight||top+processBlock.offsetHeight<0){if(playing)stopPlay();manual=false}
if(!mobile.matches&&!manual&&!playing&&!reduce.matches&&range>0){let f=Math.max(0,Math.min(1,(h-top)/range));if(Math.abs(f-position)>.0001)paint(f)}
all('nav a').forEach(a=>{let r=$(a.hash).getBoundingClientRect();a.classList.toggle('active',r.top<=h+60&&r.bottom>h+60)})}
function wheel(){if(!mobile.matches&&manual&&!reduce.matches&&!document.querySelector("dialog[open]")){
 let top=processBlock.getBoundingClientRect().top,h=$('.back').offsetHeight,range=processBlock.offsetHeight-stage.offsetHeight
 if(top<h+3&&top>h-range-3&&range>0)scrollBy(0,top-h+range*position)
 stopPlay();manual=false
}}
addEventListener('wheel',wheel,{passive:true});addEventListener('touchmove',e=>{if(!e.target.closest('.model'))wheel()},{passive:true})
addEventListener('scroll',()=>{if(!queued)queued=requestAnimationFrame(scrollUpdate)},{passive:true})
addEventListener('resize',()=>{world?.resize();scrollUpdate()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay()})
paint(0);scrollUpdate()

