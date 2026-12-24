const $ = selector => document.querySelector(selector)
const key = dish => dish.cat+'/'+dish.name
const path = dish => '#'+encodeURIComponent(key(dish))
const base = 'https://github.com/Gar-b-age/CookLikeHOC/blob/4d8e06812f501b8369bb9f00804141462f22bf7c/'
const ingredients = title => /配料|原料|品类|已知成分/.test(title)
const categories = ['全部',...new Set(recipes.map(r=>r.cat))]
const byId = new Map(recipes.map(r=>[key(r),r]))
const favorites = new Set()
try {JSON.parse(localStorage.getItem('mv-cookbook')||'[]').forEach(x=>favorites.add(x))} catch {}
let group='全部', saved=false, matches=[], scrollTopBefore=0
const catalog=$('#catalog'), article=$('article'), query=$('#query'), only=$('#only')
const dishTypes = [
  [/番茄|西红柿/,'🍅'],[/鸡蛋|蒸蛋|蛋花|茶叶蛋/,'🥚'],[/虾/,'🦐'],[/鱼/,'🐟'],
  [/馄饨|饺|包子/,'🥟'],[/牛肉|牛腩|牛排/,'🥩'],[/茄子/,'🍆'],[/豌豆|豆角/,'🫛'],
  [/玉米/,'🌽'],[/蘑菇|香菇|菌|木耳/,'🍄'],[/南瓜|红薯/,'🍠'],[/土豆/,'🥔'],
  [/黄瓜/,'🥒'],[/白菜|青菜|时蔬|菜心|包菜/,'🥬'],[/面条|面$|拌面/,'🍜'],
  [/饭/,'🍚'],[/鸡腿|鸡翅|鸡块/,'🍗'],[/牛奶|酸奶|豆浆/,'🥛'],[/茶/,'🍵']
]
const categoryArt = {炒菜:'🍳',蒸菜:'🥢',汤:'🥣',主食:'🍚',早餐:'🥚',凉拌:'🥗',炖菜:'🍲',卤菜:'🍖',砂锅菜:'🥘',煮锅:'🍲',烫菜:'🥬',炸品:'🍤',烤类:'🍗',饮品:'🥤',配料:'🧂'}
function decorate(parent,dish){
  const art=document.createElement('span')
  art.className='dish'
  art.setAttribute('aria-hidden','true')
  art.textContent=dishTypes.find(([pattern])=>pattern.test(dish.name))?.[1]||categoryArt[dish.cat]
  parent.prepend(art)
}
function icon(parent,id){
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('class','icon '+id)
  svg.setAttribute('aria-hidden','true')
  const use=document.createElementNS(ns,'use')
  use.setAttribute('href','#'+id)
  svg.append(use)
  parent.prepend(svg)
}
function add(parent,tag,text){
  const el=document.createElement(tag)
  if(text) el.textContent=text
  parent.append(el)
  return el
}
$('#intro').textContent=recipes.filter(r=>r.steps).length+' 份做法 · '+recipes.filter(r=>!r.steps).length+' 条配料与商品资料'
for(const name of categories){
  add($('#groups'),'button',name).onclick=()=>{ group=name; list() }
}
function list(){
  const terms=query.value.trim().toLowerCase().split(/\s+/)
  matches=recipes.filter(r=>{
    if(group!=='全部' && r.cat!==group || only.checked&&!r.steps || saved&&!favorites.has(key(r)))return false
    const words=[r.name,...r.parts.filter(p=>ingredients(p.title)).flatMap(p=>p.rows)].join(' ').toLowerCase()
    return terms.every(t=>words.includes(t))
  })
  for(const btn of $('#groups').children)btn.setAttribute('aria-pressed',btn.textContent===group)
  $('#heading').textContent=(saved?'我的收藏 · ':'')+group
  $('#saved').setAttribute('aria-pressed',saved)
  $('#total').textContent=matches.length+' 条'
  $('#empty').hidden=matches.length>0
  const fragment=document.createDocumentFragment()
  for(const dish of matches){
    const a=add(fragment,'a')
    a.className='entry'
    a.href=path(dish)
    const span=add(a,'span',dish.name)
    decorate(a,dish)
    add(span,'small',dish.cat+' · '+(dish.steps?'查看做法':'仅资料')+(favorites.has(key(dish))?' · 已收藏':''))
  }
  $('#results').replaceChildren(fragment)
  const possible=matches.some(d=>d.steps)
  $('#random').disabled=!possible
  const caption=$('#random span')||$('#random')
  caption.textContent=possible?'随机选一道':'暂无做法'
}
query.oninput=only.onchange=list
$('#saved').onclick=()=>{saved=!saved;list()}
$('#reset').onclick=()=>{query.value='';group='全部';saved=only.checked=false;list()}
$('#random').onclick=()=>{
  const pool=matches.filter(d=>d.steps)
  if(pool.length)location.hash=path(pool[Math.floor(Math.random()*pool.length)])
}
function detail(dish){
  article.replaceChildren()
  const bar=add(article,'div')
  bar.className='row'
  add(bar,'button','← 返回食谱').onclick=()=>{if(history.state?.fromList)history.back();else location.hash=''}
  const save=add(bar,'button')
  function status(){
    const active=favorites.has(key(dish))
    save.textContent=active?'已收藏':'收藏'
    icon(save,'heart')
    save.setAttribute('aria-pressed',active)
  }
  status()
  save.onclick=()=>{
    const id=key(dish)
    if(favorites.has(id))favorites.delete(id)
    else favorites.add(id)
    try{ localStorage.setItem('mv-cookbook',JSON.stringify([...favorites])) }catch{save.title='仅本次浏览有效'}
    status()
  }
  decorate(add(article,'h1',dish.name),dish)
  add(article,'p','老乡鸡 / '+dish.cat+' · '+(dish.steps?'门店配方':'资料条目')).className='note'
  add(article,'aside',dish.steps?'保留门店批量用量，部分步骤涉及预制品。备好一项食材就可以勾选一项。':'原资料未列制作步骤，以下仅列已披露信息。')
  for(const {title,rows} of dish.parts){
    if(!rows.length&&title==='步骤')continue
    const heading=add(article,'h2',title==='步骤'?'制作步骤':title)
    icon(heading,ingredients(title)?'basket':title==='营养成分'?'leaf':'pot')
    if(ingredients(title)){
      for(const row of rows){
        const label=add(article,'label')
        add(label,'input').type='checkbox'
        add(label,'span',row)
      }
    }else if(title==='营养成分'){
      const panel=add(article,'div')
      panel.className='nutrition'
      for(const row of rows)add(panel,'span',row)
    }else if(rows.length){
      const steps=add(article,'ol')
      for(const row of rows)add(steps,'li',row)
    }
  }
  add(article,'a','查看这道菜的原始资料 ↗').href=base+dish.cat+'/'+encodeURIComponent(dish.name)+'.md'
}
function route(){
  let dish
  try{dish=byId.get(decodeURIComponent(location.hash.slice(1)))}catch{}
  if(dish){
    if(!catalog.hidden && !initial){
      scrollTopBefore=scrollY
      history.replaceState({fromList:true},'')
    }
    catalog.hidden=true
    article.hidden=false
    detail(dish)
    document.title=dish.name+' · 老乡鸡食谱'
    scrollTo(0,0)
  }else{
    article.hidden=true
    catalog.hidden=false
    document.title='老乡鸡食谱 · MariaViVi'
    list()
    scrollTo(0,scrollTopBefore)
  }
}
history.scrollRestoration='manual'
let initial=true
route()
initial=false
addEventListener('hashchange',route)
