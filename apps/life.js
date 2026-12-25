export function mount(id,{app,$,el,button,read,save,pick,notice,copy,searchFood,signal}){
 function menu(){
  app.innerHTML=`<form class="stack panel"><label for="pantry">冰箱里有什么？</label>
  <input id="pantry" placeholder="如 番茄 鸡蛋，留空随机选菜">
  <div class="row"><select aria-label="食谱来源"><option value="">全部食谱</option><option>做饭指南</option><option>老乡鸡</option></select><button class="primary">换一道</button></div></form><section class="stack panel"></section>`
  let last
  const result=$('#app section')
  async function choose(e){
   e?.preventDefault()
   const src=$('#app select').value
   const rows=(await searchFood($('#pantry').value)).filter(d=>d.meal&&(!src||d.source===src))
   if(signal.aborted)return
   result.replaceChildren()
   if(!rows.length)return el(result,'p','暂时没找到，试试少填一种食材。')
   last=pick(rows.length>1?rows.filter(d=>d!==last):rows)
   el(result,'small',last.source+' · '+last.cat+' · 共匹配 '+rows.length+' 道')
   el(result,'h2',last.name,'large')
   el(result,'p',last.items.join('、'))
   el(result,'a','查看做法 →').href=last.url
  }
  $('#app form').onsubmit=choose
  return choose()
 }
 async function week(){
  app.textContent='正在读取食谱…'
  const rows=(await searchFood()).filter(d=>d.meal&&d.items.length)
  if(signal.aborted)return
  const labels=new Map(rows.map(d=>[d.name+' · '+d.source+' / '+d.cat,d]))
  const breakfast=rows.filter(d=>d.cat==='早餐')
  let plan=read('week',Array(21).fill('')),checked=new Set(read('grocery'))
  app.innerHTML=`<div class="row"><button class="primary" id="fill">随机补齐空位</button><button id="clear">清空本周</button><small>从候选中选菜可自动汇总食材，自填菜名请自行补充采购。</small></div>
  <datalist id="options"></datalist><div id="days" class="stack"></div>
  <section class="stack panel"><div class="bar"><h2>采购清单</h2><button id="copyList">复制待买</button></div>
  <small>数字表示用到该食材的餐次，分量及可选配料请查看原食谱。</small><div class="row" id="shopping"></div></section>`
  for(const name of labels.keys())el($('#options'),'option').value=name
  const inputs=[],links=[]
  for(let i=0;i<21;i++){
   const day='周'+'一二三四五六日'[Math.floor(i/3)]
   if(i%3===0)el(el($('#days'),'section',null,'stack'),'h2',day)
   const line=el($('#days').lastChild,'div',null,'row')
   const slot=['早餐','午餐','晚餐'][i%3]
   const label=el(line,'label',slot)
   const input=el(line,'input')
   label.htmlFor=input.id='meal'+i
   input.setAttribute('list','options')
   input.placeholder='搜索菜名'
   input.onfocus=()=>input.select()
   input.style.flex='1'
   input.onchange=()=>{
    const match=rows.find(d=>d.name===input.value.trim())
    plan[i]=match?key(match):input.value.trim()
    update()
   }
   inputs.push(input);links.push(el(line,'a','做法'))
   button(line,'换',()=>{plan[i]=random(i);update()}).setAttribute('aria-label','更换'+day+slot)
  }
  const key=d=>d.name+' · '+d.source+' / '+d.cat
  function random(i){
   const pool=i%3===0?breakfast:rows.filter(d=>d.cat!=='早餐')
   return key(pick(pool.filter(d=>!plan.includes(key(d))))||pick(pool))
  }
  $('#fill').onclick=()=>{
   if(plan.every(Boolean))return notice('已排满，可单独换菜或清空重排')
   for(let i=0;i<21;i++)if(!plan[i])plan[i]=random(i)
   update()
  }
  $('#clear').onclick=()=>{if(confirm('清空本周菜单和勾选记录？')){plan.fill('');update()}}
  function update(){
   const counts=new Map()
   plan.forEach((name,i)=>{
    inputs[i].value=name
    const dish=labels.get(name)
    links[i].hidden=!dish
    if(!dish)return
    links[i].href=dish.url
    for(const item of new Set(dish.items))counts.set(item,(counts.get(item)||0)+1)
   })
   checked=new Set([...checked].filter(s=>counts.has(s)))
   save('week',plan);save('grocery',[...checked])
   const box=$('#shopping')
   box.textContent=counts.size?'':'选好菜后，这里会列出要买的食材。'
   for(const [s,n] of counts){
    const label=el(box,'label')
    const input=el(label,'input');input.type='checkbox';input.checked=checked.has(s)
    input.onchange=()=>{if(input.checked)checked.add(s);else checked.delete(s);save('grocery',[...checked])}
    label.append(s+(n>1?' ×'+n:''))
   }
   $('#copyList').onclick=()=>copy([...counts].filter(([s])=>!checked.has(s)).map(([s,n])=>s+' ×'+n).join('\n'))
  }
  update()
 }
 function focus(){
  app.innerHTML=`<section class="panel stack center"><div class="row"><label>专注 <input type="number" min="1" max="180" value="25"> 分</label><label>休息 <input type="number" min="1" max="60" value="5"> 分</label></div>
  <h2 aria-live="polite"></h2><output class="large"></output><div class="row"><button class="primary" id="start">开始</button><button id="reset">重置</button><button id="skip">切换</button></div><small></small></section>`
  const lengths=app.querySelectorAll('input'),start=$('#start'),status=$('#app h2')
  let total=read('focus',0),rest=false,remaining,end=0
  function paint(){
   const n=Math.ceil(remaining/1000)
   const stamp=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
   $('#app output').textContent=stamp
   document.title=stamp+' · '+status.textContent
   $('#app small').textContent='累计完成 '+total+' 次专注 · 请保留此标签页以接收页面提醒'
   start.textContent=end?'暂停':'开始'
   for(const field of lengths)field.disabled=!!end
  }
  function reset(){
   end=0;status.textContent=rest?'休息':'专注'
   const field=lengths[+rest]
   remaining=Math.min(+field.max,Math.max(1,Math.round(+field.value)))*60000
   paint()
  }
  function tick(){
   if(!end)return
   remaining=end-Date.now()
   if(remaining<=0){
    if(!rest)save('focus',++total)
    rest=!rest;reset();status.textContent=rest?'专注完成，该休息了':'休息结束，准备专注';paint()
   }else paint()
  }
  for(const field of lengths)field.onchange=reset
  start.onclick=()=>{
   if(end){tick();end=0}
   else{for(const field of lengths)if(!field.reportValidity())return
    status.textContent=rest?'休息':'专注';end=Date.now()+remaining}
   paint()
  }
  $('#reset').onclick=reset
  $('#skip').onclick=()=>{rest=!rest;reset()}
  reset()
  const clock=setInterval(tick,300)
  signal.addEventListener('abort',()=>clearInterval(clock))
 }
 return {menu,week,focus}[id]()
}
