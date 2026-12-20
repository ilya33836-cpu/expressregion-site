const $=selector=>document.querySelector(selector)
const slides=[...document.querySelectorAll('.photos img')]
let current=0
let target=0
const cover=slides[0]
const products=$('#products')
const samples='image-set(url("crops.avif") type("image/avif"),url("crops.jpg") type("image/jpeg"))'
const showProducts=()=>products.style.setProperty('--samples',CSS.supports('background-image',samples)?samples:'url("crops.jpg")')

async function prepareSlide(slide,priority){
 slide.fetchPriority=priority
 if(!slide.hasAttribute('src')){
  const source=slide.previousElementSibling
  source.srcset=source.dataset.srcset
  slide.src=slide.dataset.src
 }
 try{
  await slide.decode()
  return true
 }catch{
  return slide.complete && slide.naturalWidth>0
 }
}

document.querySelectorAll('.controls button').forEach((button,index)=>button.onclick=async()=>{
 const next=target=(target+(index?1:slides.length-1))%slides.length
 if(next===current)return
 const ready=await prepareSlide(slides[next],'high')
 if(target!==next)return
 if(!ready){target=current;return}
 slides[current].classList.remove('active','zoom')
 current=next
 slides[current].classList.add('active','zoom')
 $('output').textContent='0'+(current+1)
 $('.controls i').style.setProperty('--progress',(current+1)/slides.length)
})

// Leave the connection free for the cover unless the visitor navigates immediately.
const startGallery=()=>{
 // Begin the first zoom only when the image is visible, including cache hits.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(current===0)cover.classList.add('zoom')
 }))
 showProducts()
 for(const slide of slides.slice(1)){
  if(!slide.hasAttribute('src'))prepareSlide(slide,'low')
 }
}
if(cover.complete)startGallery()
else{
 cover.addEventListener('load',startGallery,{once:true})
 cover.addEventListener('error',startGallery,{once:true})
 window.addEventListener('scroll',showProducts,{once:true,passive:true})
}

const toggleMenu=show=>{
 $('#links').classList.toggle('show',show)
 $('.hero').classList.toggle('menu-open',show)
 $('#menu').setAttribute('aria-expanded',show)
 $('#menu').textContent=show?'×':'☰'
 const isRu=document.documentElement.lang==='ru'
 $('#menu').setAttribute('aria-label',show?(isRu?'Закрыть меню':'Close menu'):(isRu?'Меню':'Menu'))
}
$('#menu').addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0)return
 toggleMenu(!$('#links').classList.contains('show'))
})
$('#menu').onclick=event=>{
 if(event.detail===0)toggleMenu(!$('#links').classList.contains('show'))
}
$('header').addEventListener('click',event=>{if(event.target.closest('a'))toggleMenu(false)})
document.addEventListener('click',event=>{if(!event.target.closest('header')&&$('#links').classList.contains('show'))toggleMenu(false)})
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#links').classList.contains('show')){toggleMenu(false);$('#menu').focus()}})

const translations=[]
function bind(node,ru,property='textContent'){
 const en=node[property]
 translations.push(isRu=>{node[property]=isRu?ru:en})
}
function group(selector,values,firstChild=false){
 document.querySelectorAll(selector).forEach((node,index)=>bind(firstChild?node.firstChild:node,values[index]))
}

const productData=[
 {name:'Coriander seeds',ru:'Семена кориандра',description:'For spice blends and food processing. Tell us your preferred seed size and purity requirements.',ruDescription:'Для производства пряностей и пищевых продуктов. Укажите желаемый размер семян и требования к чистоте.'},
 {name:'Flaxseed',ru:'Семена льна',description:'For milling, baking or oil pressing. Include the intended use and any oil content requirements.',ruDescription:'Для помола, выпечки или отжима масла. Уточните назначение семян и требования к масличности.'},
 {name:'Lentils',ru:'Чечевица',description:'Tell us which colour and size you need and whether you prefer whole or split lentils.',ruDescription:'Укажите цвет и размер зёрен, а также какая чечевица вам нужна — целая или колотая.'},
 {name:'Peas',ru:'Горох',description:'Specify your preferred variety, processing requirements and destination market.',ruDescription:'Укажите предпочтительный сорт, требования к обработке и страну поставки.'}
]
for(const product of productData){
 const link=document.createElement('a')
 link.href='#contact'
 const sample=document.createElement('div');sample.className='sample';sample.setAttribute('aria-hidden','true')
 const title=document.createElement('h3');title.textContent=product.name;bind(title,product.ru)
 const description=document.createElement('p');description.textContent=product.description;bind(description,product.ruDescription)
 const action=document.createElement('span');action.className='product-action';action.textContent='Contact us';bind(action,'Связаться')
 link.append(sample,title,description,action)
 $('#list').append(link)
}

bind($('title'),'ООО «Экспресс Регион» — экспорт сельхозпродукции из России')
bind($('meta[name=description]'),'Узнайте о поставках кориандра, семян льна, чечевицы и гороха из России. ООО «Экспресс Регион», Санкт-Петербург.','content')
bind($('.languages'),'Язык','ariaLabel')
bind($('#menu'),'Меню','ariaLabel')
bind($('.controls button'),'Предыдущее фото','ariaLabel')
bind($('.controls button:nth-child(2)'),'Следующее фото','ariaLabel')
group('nav a',['Продукция','О компании','Контакты','Связаться с нами'],true)
bind($('.brand-name'),'Экспресс Регион')
bind($('#about h2 .company-name'),'ООО «Экспресс Регион»')
bind($('h1'),'Экспорт семян<br>и бобовых из России','innerHTML')
bind($('.intro p'),'ООО «Экспресс Регион» поставляет семена кориандра и льна, чечевицу и горох зарубежным покупателям.','innerHTML')
group('header .cta,.intro .cta',['Связаться с нами ','Смотреть продукцию '],true)
bind($('.pdf').lastChild,'Презентация (PDF, EN)')
bind($('#products h2'),'Наша продукция')
group('#about p',[
 'Мы экспортируем из России семена кориандра и льна, чечевицу и горох.',
 'Приглашаем к сотрудничеству импортёров, дистрибьюторов и производителей продуктов питания со всего мира. Готовы обсудить пробную партию или согласовать объёмы и график регулярных поставок.',
 'Наша цель — выстраивать долгосрочные взаимовыгодные отношения с партнёрами.'
])
bind($('#contact h2'),'Свяжитесь с нами')
bind($('#contact>p'),'Напишите или позвоните нам, чтобы обсудить продукцию, условия поставки и сотрудничество.')
bind($('.company-location'),'Санкт-Петербург, Россия')
bind($('.company-contact-name'),'ООО «Экспресс Регион»')
bind(document.querySelector('title'),'ООО «Экспресс Регион» — экспорт сельхозпродукции из России')
bind($('meta[name="description"]'),'Свяжитесь с ООО «Экспресс Регион» по вопросам экспорта семян кориандра и льна, чечевицы и гороха из России.','content')
group('.contact-label',['Компания','Электронная почта','Телефон','Мессенджеры'])
bind($('footer').firstChild,'© ООО «Экспресс Регион» ')
bind($('footer a[href="#home"]'),'Наверх ↑')

const languages=document.querySelectorAll('.languages button')
for(const button of languages)button.onclick=()=>{
 document.documentElement.lang=button.lang
 languages.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
 translations.forEach(update=>update(button.lang==='ru'))
 if($('#links').classList.contains('show'))toggleMenu(true)
}
document.querySelector('.languages button[lang="ru"]').click()
