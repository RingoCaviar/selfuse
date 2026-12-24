'use strict'
const $=selector=>document.querySelector(selector)
const directory=$('#directory'), article=$('article'), list=$('#list')
const query=$('input[type=search]'), level=$('select')
const byId=new Map(dishes.map(d=>[d.id,d]))
const favorites=new Set(), cache=new Map()
try{for(const id of JSON.parse(localStorage.getItem('mv-howtocook')||'[]'))favorites.add(id)}catch{}
let category='',savedOnly=false,results=[],limit=24,revision=0
function add(parent,tag,text){
  const el=document.createElement(tag)
  if(text)el.textContent=text
  parent.append(el)
  return el
}
function renderList(reset=true){
  if(reset)limit=24
  const words=query.value.trim().toLowerCase().replaceAll('番茄','西红柿').split(/\s+/)
  results=dishes.filter(d=>{
    if(category&&d.group!==category||level.value&&d.stars!==Number(level.value)||savedOnly&&!favorites.has(d.id))return false
    const text=(d.name+' '+d.ingredients).toLowerCase().replaceAll('番茄','西红柿')
    return words.every(w=>text.includes(w))
  })
  for(const button of $('nav').children)button.setAttribute('aria-pressed',button.dataset.group===category)
  $('#saved').setAttribute('aria-pressed',savedOnly)
  $('#saved').textContent=savedOnly?'♥ 收藏':'♡ 收藏'
  $('#title').textContent=(savedOnly?'我的收藏 · ':'')+(groups[category]||'全部食谱')
  $('#total').textContent=results.length+' 道'
  $('#empty').hidden=results.length>0
  $('#random').disabled=!results.length
  const batch=document.createDocumentFragment()
  for(const d of results.slice(0,limit)){
    const link=add(batch,'a')
    link.className='dish'
    link.href='#'+d.id
    link.append(dishArt(d,'thumb'))
    const title=add(link,'span',d.name)
    add(title,'small',groups[d.group]+' · 难度 '+d.stars+' 星'+(favorites.has(d.id)?' · 已收藏':''))
  }
  list.replaceChildren(batch)
  $('#more').hidden=results.length<=limit
  $('#more').textContent='再看 '+Math.min(24,Math.max(0,results.length-limit))+' 道'
}
$('#summary').textContent=Object.keys(groups).length+' 个分类 · '+dishes.length+' 道食谱'
for(let i=1;i<=5;i++)level.add(new Option('难度 '+i+' 星',i))
for(const [id,name] of Object.entries({'':'全部',...groups})){
  const btn=add($('nav'),'button',({condiment:'酱料等','semi-finished':'半成品'})[id]||name)
  btn.dataset.group=id
  btn.onclick=()=>{category=id;renderList()}
}
query.oninput=level.onchange=()=>renderList()
$('#saved').onclick=()=>{savedOnly=!savedOnly;renderList()}
$('#more').onclick=()=>{limit+=24;renderList(false)}
$('#clear').onclick=()=>{category=level.value=query.value='';savedOnly=false;renderList()}
$('#random').onclick=()=>kitchen.choose(results,d=>({
  url:'#'+d.id,meta:groups[d.group]+' · 难度 '+d.stars+' 星',
  items:d.ingredients.replace(/[（(][^）)]*[）)]/g,'').split(/\s+/).filter(Boolean).slice(0,4).join('、')
}))
async function getBundle(name){
  if(!cache.has(name)){
    const response=await fetch('recipes/'+name+'.json')
    if(!response.ok)throw Error('未找到食谱')
    cache.set(name,await response.json())
  }
  return cache.get(name)
}
function showContent(d,record){
  const [path,kcal,intro,ingredients,amount,steps,extra]=record
  let guide=[]
  add(article,'p',groups[d.group]+' · 难度 '+d.stars+' 星 · 原谱预估 '+kcal+'（份量见原谱）').className='note'
  for(const [heading,html] of [['',intro],['原料与工具',ingredients],['用量与配比',amount],['制作步骤',steps],['补充说明',extra]]){
    if(!html)continue
    if(heading)add(article,'h2',heading)
    const body=add(article,'div')
    // Only repository-local, pre-escaped recipe markup is rendered here.
    body.innerHTML=html
    if(heading==='制作步骤')guide=kitchen.stepsFrom(body)
    if(heading==='原料与工具'){
      body.className='checks'
      for(const li of body.querySelectorAll('ul li')){
        if(li.querySelector('ul,ol,p,img'))continue
        const label=document.createElement('label')
        add(label,'input').type='checkbox'
        add(label,'span').append(...li.childNodes)
        li.append(label)
      }
    }
  }
  const source=add(article,'a','在 GitHub 查看原食谱 ↗')
  source.href='https://github.com/Anduin2017/HowToCook/blob/'+edition+'/'+path.split('/').map(encodeURIComponent).join('/')
  source.target='_blank'
  source.rel='noreferrer'
  kitchen.setup(article,d.name,guide)
}
let directoryY=0
async function route(){
  const token=++revision
  const d=byId.get(location.hash.slice(1))
  if(!d){
    directory.hidden=false
    article.hidden=true
    document.title='程序员做饭指南 · MariaViVi'
    renderList(false)
    scrollTo(0,directoryY)
    return
  }
  if(!directory.hidden)directoryY=scrollY
  directory.hidden=true
  article.hidden=false
  article.replaceChildren()
  scrollTo(0,0)
  document.title=d.name+' · HowToCook'
  const bar=add(article,'div')
  bar.className='bar'
  add(bar,'button','← 食谱目录').onclick=()=>{location.hash=''}
  const star=add(bar,'button')
  function update(){
    star.textContent=favorites.has(d.id)?'♥ 已收藏':'♡ 收藏'
    star.setAttribute('aria-pressed',favorites.has(d.id))
  }
  update()
  star.onclick=()=>{
    if(favorites.has(d.id))favorites.delete(d.id)
    else favorites.add(d.id)
    update()
    kitchen.pop(star)
    try{localStorage.setItem('mv-howtocook',JSON.stringify([...favorites]))}catch{star.title='仅本次浏览有效'}
  }
  add(article,'h1',d.name).prepend(dishArt(d,'thumb'))
  const status=add(article,'p','正在读取食谱…')
  try{
    const data=await getBundle(d.group)
    if(token!==revision)return
    showContent(d,data[d.id])
    status.remove()
  }catch{
    status.textContent='食谱读取失败。'
    add(status,'button','重试').onclick=route
  }
}
history.scrollRestoration='manual'
addEventListener('hashchange',route)
route()
