const serviceContent=[['procurement','01 / ЗАКУПКИ','Комплектующие\nи материалы','Подбираем и закупаем\nнеобходимое для проекта'],['leasing','02 / ЛИЗИНГ','Финансовые\nрешения','Подбираем подходящие\nусловия финансирования'],['supply','03 / ПОСТАВКИ','Снабжение\nобъектов','Организуем поставки\nоборудования и материалов'],['logistics','04 / ЛОГИСТИКА','Доставка\nи координация','Согласуем перевозку\nи передачу результата'],['security','05 / ОХРАНА','Защита\nобъектов','Подключаем услуги охраны\nпо потребности проекта'],['food','06 / ПИТАНИЕ','Корпоративное\nобслуживание','Организуем питание\nдля команд проекта']];
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const machines=[
 ['st','01 / СТ-АВТО','Пожарная техника','Специализированные машины\nи комплектации под требования заказчика','Обсудить решение'],
 ['mpz','02 / МПЗ','Мобильные комплексы','Подбираем оборудование и планировку\nдля выездной работы команды','Обсудить комплекс'],
 ['silach','03 / «СИЛАЧ»','Мобильные котельные','Подбираем мощность котельной\nпод нагрузку вашего объекта','Обсудить котельную']]
function reveal(el,delay=0){
 if(!motion.matches)el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:610,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'})
}
for(const article of document.querySelectorAll('article')){
 const q=s=>article.querySelector(s),all=s=>Array.from(article.querySelectorAll(s)),mobile=article.className==='m'
 const texts=all('text'), caption=texts.find(t=>t.textContent==='01 / СТ-АВТО')
 const tech=q('.tech'), form=q('form'), task=form.querySelectorAll('input')[2]
 const swapMachine=gallery(q('.st'),machines.map(m=>m[0]))
 const swapIcon=gallery(q('.procurement'),serviceContent.map(m=>m[0]))
 function select(index,focus=false){
  tech.replaceChildren()
  machines.forEach(([file,label,title,desc,cta],i)=>{
   const b=document.createElement('button')
   b.innerHTML='<small>'+label+'</small><strong>'+title+'</strong>'
   b.setAttribute('aria-expanded',i===index)
   b.onclick=()=>select(i,true)
   tech.append(b)
   if(i!==index)return
   const info=document.createElement('div')
   info.className='detail'
   info.textContent=mobile&&i===0?'Специализированные машины\nпод требования заказчика':desc
   const a=document.createElement('a')
   a.className='cta';a.href='#'+article.className+'3';a.textContent=cta
   a.onclick=()=>{if(!task.value||machines.some(m=>m[2]===task.value))task.value=title}
   info.append(a);tech.append(info)
   caption.textContent=label
   swapMachine(file)
   if(focus){b.focus({preventScroll:true});reveal(info)}
  })
 }
 select(0)
 const buttons=all('.service'),base=texts.findIndex(t=>t.textContent==='01 / ЗАКУПКИ')
 buttons.forEach((button,i)=>button.onclick=()=>{
  const [file,label,heading,desc]=serviceContent[i]

  swapIcon(file)
  const lines=[label,...heading.split('\n'),...(mobile&&!i?'Закупаем необходимое\nдля проекта':desc).split('\n')]
  lines.forEach((line,n)=>{
   let el=texts[base+n];el.textContent=line
   if(mobile&&n>2)el.setAttribute('font-size',Math.min(13,300/line.length))
   reveal(el,n*35)
  })
  buttons.forEach((b,j)=>{
   const active=i===j,number=texts[base+5+j*2],title=number.nextElementSibling
   b.setAttribute('aria-pressed',active)
   number.previousElementSibling.setAttribute('stroke',active?'#C88C58':'#51453F')
   number.setAttribute('fill',active?'#C88C58':'#BBB3AC')
   title.setAttribute('fill',active?'#F5F3F0':'#BBB3AC')
   title.nextElementSibling.firstElementChild.setAttribute('stroke',active?'#C88C58':'#BBB3AC')
  })
 })
 q('form button').disabled=false
 form.onsubmit=e=>{e.preventDefault();form.reset();q('output').textContent='Готово — проверка пройдена, данные не отправлены'}
 form.oninput=()=>q('output').textContent=''
 if(mobile){
  const menu=q('.menu'),nav=q('nav')
  const toggle=open=>{nav.hidden=!open;menu.setAttribute('aria-expanded',open)}
  menu.onclick=()=>toggle(nav.hidden)
  nav.onclick=()=>toggle(false)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){toggle(false);menu.focus()}})
 }
 const observer=new IntersectionObserver(entries=>{
  let i=0
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const el=entry.target
   observer.unobserve(el)
   if(motion.matches)continue
   reveal(el,Math.min(i++,6)*55)
   if(texts.slice(7,12).includes(el)&&['03','06','800+'].includes(el.textContent)){
    const target=parseInt(el.textContent),t=performance.now()
    requestAnimationFrame(function tick(now){
     const p=Math.max(0,Math.min(1,(now-t)/1100))
     el.textContent=String(Math.floor(target*(1-(1-p)**3))).padStart(2,'0')+(target===800?'+':'')
     if(p<1)requestAnimationFrame(tick)
    })
   }
  }
 })
 ;[...texts,...all('.engineer,.monolith,.gallery'),tech,form].forEach(el=>observer.observe(el))
 setupContour(article,q('.monolith'),mobile)
 if(!mobile)setupPrism(q('.hero'))
}
function gallery(original,files){
 const group=document.createElementNS(original.namespaceURI,'g')
 group.setAttribute('class','gallery')
 original.before(group)
 group.append(original)
 const frames=files.map((file,i)=>{
  const element=i?original.cloneNode(false):original
  element.classList.add('frame')
  element.style.opacity=i?0:1
  if(i){element.setAttribute('href',file+'.webp');original.before(element)}
  const preload=new Image()
  preload.src=file+'.webp'
  return {element,file,ready:preload.decode().catch(()=>{})}
 })
 let current=files[0]
 return async file=>{
  current=file
  await frames.find(f=>f.file===file).ready
  if(current===file)frames.forEach(f=>f.element.style.opacity=f.file===file?1:0)
 }
}
function setupContour(article,image,mobile){
 const group=document.createElementNS(image.namespaceURI,'g')
 image.before(group)
 group.append(image)
 const center=mobile?[195,1532.5]:[1067.5,1696]
 group.setAttribute('transform','translate('+center+') scale('+(mobile?1.1:1.125)+') translate('+center.map(x=>-x)+')')
 const areas=['34% 28%,50% 1%,67% 28%,50% 40%','13% 66%,34% 28%,50% 40%,67% 28%,88% 66%,69% 69%,49% 47%','13% 66%,49% 47%,69% 69%,88% 66%,50% 99%']
 let fixed=-1
 const rows=['Управление','Производство','Инфраструктура'].map((name,i)=>{
  const facet=image.cloneNode(false)
  facet.setAttribute('class','facet')
  facet.style.clipPath='polygon('+areas[i]+') fill-box'
  facet.style.transformBox='fill-box'
  group.append(facet)
  const b=document.createElement('button')
  b.className='competency'
  b.style.top=(mobile?(1708+79*i)/3.9:(1742+87*i)/14.4)+'cqw'
  b.setAttribute('aria-label',name)
  article.insertBefore(b,article.querySelector('.tech'))
  b.onpointerenter=b.onfocus=()=>show(i)
  b.onpointerleave=b.onblur=()=>show(fixed)
  b.onclick=()=>{fixed=fixed===i?-1:i;show(fixed)}
  return {b,facet}
 })
 function show(index){
  rows.forEach(({b,facet},j)=>{
   b.setAttribute('aria-pressed',fixed===j)
   for(const el of [b,facet])el.classList.toggle('lit',index===j)
  })
 }
 show(-1)
 function update(){
  if(!article.offsetWidth)return
  const mid=article.getBoundingClientRect().top+center[1]*article.offsetWidth/(mobile?390:1440)
  const shift=motion.matches||mobile?0:Math.tanh((innerHeight/2-mid)/500)*12
  group.style.translate='0 '+shift+'px'
 }
 addEventListener('scroll',update,{passive:true})
 addEventListener('resize',update)
 motion.addEventListener('change',update)
 update()
}
function setupPrism(hero){
 const glass=hero.querySelector('.glass')
 let x=0,y=0,tx=0,ty=0,scroll=0,last=0,frame=0,visible=false
 const desktop=matchMedia('(min-width:951px)')
 function reset(){tx=ty=0}
 hero.onpointermove=e=>{
  if(e.pointerType==='touch'||motion.matches)return
  const r=hero.getBoundingClientRect()
  tx=2*(e.clientX-r.left)/r.width-1
  ty=2*(e.clientY-r.top)/r.height-1
 }
 hero.onpointerleave=hero.onpointercancel=reset
 addEventListener('blur',reset)
 function tick(now){
  const dt=Math.min(50,now-last),k=1-Math.exp(-dt/220)
  last=now
  x+=(tx-x)*k;y+=(ty-y)*k
  const bounds=hero.getBoundingClientRect()
  scroll+=(Math.max(0,-bounds.top)*.34-scroll)*(1-Math.exp(-dt/85))
  const t=now*.00053, yaw=4.7*Math.sin(t)+10*x,pitch=1.6*Math.cos(t*.79)-6*y
  glass.style.transform='translate3d('+x*2.1+'%,'+(scroll+bounds.height*(y*.018+.008*Math.sin(t*1.44)))+'px,0) rotateY('+yaw+'deg) rotateX('+pitch+'deg)'
  glass.style.setProperty('--shine',(50+Math.sin(t)*18+x*12-y*4)+'%')
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame)
  reset();x=y=scroll=0;glass.removeAttribute('style')
  if(visible&&desktop.matches&&!motion.matches)frame=requestAnimationFrame(tick)
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero)
 desktop.addEventListener('change',sync)
 motion.addEventListener('change',sync)
}
