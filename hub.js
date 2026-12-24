import {$,el,button,read,save,notice,download,app} from './apps/common.js'
const paths={
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20 15A9 9 0 0 1 9 3 9.4 9.4 0 1 0 20 15Z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z',
 food:'M2 11h20Q20 20 12 20T2 11ZM8 22h8M7 8Q6 4 17 2M13 8l8-5',
 tools:'M3 8h18v12H3zM8 8V4h8v4M3 13h18M8 12v3m8-3v3',
 dev:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
 games:'M8 6h8q4 0 5 7t-5 3H8q-6 4-5-3t5-7ZM6 11h4m-2-2v4m7-1h.2M18 10h.2',
 life:'M12 21C-9 8 8-3 12 8 16-3 33 8 12 21ZM6 12h3l2-2 2 5 2-3h3',
 ai:'M10 4Q11 12 19 13 11 14 10 22 9 14 1 13 9 12 10 4ZM19 2v6m-3-3h6',
 hoc:'M5 12q0-7 8-7 7 1 6 9Q18 21 9 20L3 18l4-2ZM12 5Q8 0 15 3q6-2 3 4m1 2 4 2-4 2m-4-4h.1M8 13q2 5 5 1',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9h4m6 0h4M5 13h3m7 0h3',
 soup:'M12 7C-4 0 2 23 12 21 22 23 28 0 12 7ZM7 4l5 4 5-4M12 8l1-6M7 11l-1 3',
 image:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M17 8h.1',
 qr:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h3v3h4m-7 4h2m5 0h.1M6 6h1m10 0h1M6 17h1',
 text:'M3 8V4h18v4M12 4v16m-4 0h8',
 draw:'M3 8l10-5 8 5v10l-9 4-9-5zM3 8l9 5 9-5M12 13v9M8 14h.1M16 16h.1M12 8h.1',
 json:'M9 3Q5 3 6 8q0 4-4 4 4 0 4 4-1 5 3 5M15 3q4 0 3 5 0 4 4 4-4 0-4 4 1 5-3 5M11 9h2m-2 6h2',
 codec:'M3 8h17l-4-4M21 16H4l4 4',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
 diff:'M9 3H3v18h6M15 3h6v18h-6M6 11h4m4 0h4m-2-2v4',
 merge:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 3h7m-3.5-3.5v7',
 mines:'M18 14a7 7 0 1 1-14 0 7 7 0 0 1 14 0M11 7q1-6 5-3M20 2v4m-2-2h4M7 14l2-3',
 sudoku:'M3 3h18v18H3zM3 9h18M9 3v18m6-18v18M3 15h18',
 gomoku:'M4 2v20M20 2v20M2 4h20M2 20h20M12 4v4m0 8v4M4 12h4m8 0h4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 menu:'M2 17h20M4 17a8 8 0 0 1 16 0M12 9V5m-2 0h4M5 21h14',
 week:'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18M7 15h3m4 0h3M7 18h3',
 focus:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 6V2m-3 0h6m3 6 3-3M12 14l3-4',
 calc:'M5 2h14v20H5zM8 6h8m-8 5h1m3 0h1m3 0h.1M8 15h1m3 0h1m3 0v4M8 19h1m3 0h1',
 token:'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
 prompts:'M3 4h18v13H9l-6 5ZM7 9l3 2-3 2m6 0h4'
}
function icon(id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 svg.setAttribute('class','icon')
 svg.setAttribute('aria-hidden','true')
 svg.innerHTML='<path d="'+paths[id]+'"/>'
 return svg
}
const groups=[
 ['food','美食区','#ffe8bd','#824117',[
 ['hoc','老乡鸡食谱','门店菜品与配料','food/laoxiangji/'],['book','程序员做饭指南','HowToCook · 374 道食谱','food/howtocook/'],['soup','海底捞番茄汤','底料版与纯手工版','food/fanqietang/']]],
 ['tools','实用工具','#dceaff','#265289',[
 ['image','图片工具箱','裁剪、压缩与批量转格式'],['qr','二维码','生成、美化与识别'],['text','文本工具箱','去重、排序、统计与替换'],['draw','随机抽签','转盘、名单与分组']]],
 ['games','游戏区','#def0d9','#2a623d',[
 ['merge','数芽合成','滑动合并相同数字'],['mines','扫雷','标记雷区，清空安全格'],['sudoku','数独','三档难度与提示'],['gomoku','五子棋','人机对弈与双人对战']]],
 ['dev','开发工具','#e4e5fb','#464985',[
 ['json','JSON 工具箱','校验、格式化与树形查看'],['codec','编解码','Base64、URL 与 Unicode'],['time','时间戳转换','秒、毫秒与时区'],['diff','代码对比','逐行查看增删差异']]],
 ['life','生活区','#ffe0d8','#923d32',[
 ['menu','今天吃什么','按食材推荐菜谱'],['week','一周食谱','安排三餐与采购清单'],['focus','番茄钟','专注计时与休息提醒']]],
 ['ai','AI 专区','#f4e2f2','#743058',[
 ['calc','API 费用计算器','OpenCode Go 与 DeepSeek','calculator/'],['token','Token 估算','文本长度与费用预估'],['prompts','Prompt 收藏夹','分类整理与一键复制']]]
]
const entries=groups.flatMap(([group,,tint,tone,items])=>items.map(([id,name,desc,href])=>({id,name,desc,href:href||'?app='+id,group,tint,tone})))
const lookup=id=>entries.find(d=>d.id===id)
const selected=lookup(new URLSearchParams(location.search).get('app'))
const theme=$('#theme')
function paint(){
 const dark=document.documentElement.dataset.theme==='dark'
 theme.replaceChildren(icon(dark?'sun':'moon'))
 theme.title=dark?'切换浅色':'切换深色'
}
theme.onclick=()=>{
 const mode=document.documentElement.dataset.theme==='dark'?'light':'dark'
 document.documentElement.dataset.theme=mode
 try{localStorage.setItem('mv-theme',mode)}catch{}
 paint()
}
paint()
const recent=id=>save('recent',[id,...read('recent').filter(v=>v!==id)].slice(0,5))
function pin(parent,d){
 const star=button(parent,'',()=>{
  const a=read('pins')
  save('pins',a.includes(d.id)?a.filter(i=>i!==d.id):[d.id,...a])
  refresh()
 },'star')
 star.append(icon('star'));star.dataset.id=d.id
}
function refresh(){
 const pins=read('pins')
 for(const b of document.querySelectorAll('.star')){
  const on=pins.includes(b.dataset.id)
  b.setAttribute('aria-pressed',on)
  b.title=(on?'取消收藏':'收藏置顶')+lookup(b.dataset.id).name
  b.setAttribute('aria-label',b.title)
 }
 const quick=$('#quick');quick.replaceChildren()
 for(const [name,ids] of [['我的收藏',pins],['最近使用',read('recent')]]){
  if(!ids.length)continue
  const row=el(quick,'div');el(row,'h2',name)
  const links=el(row,'div',null,'quicklinks')
  for(const d of ids.map(lookup).filter(Boolean)){
   const a=el(links,'a',d.name,'chip');a.prepend(icon(d.id));a.href=d.href;a.onclick=()=>recent(d.id)
  }
 }
}
function style(node,tint,tone){
 node.style.setProperty('--tint',tint);node.style.setProperty('--tone',tone)
}
function item(parent,d){
 const row=el(parent,'div',null,'item')
 style(row,d.tint,d.tone)
 const a=el(row,'a');a.href=d.href;a.onclick=()=>recent(d.id)
 el(a,'span',null,'tile').append(icon(d.id))
 const label=el(a,'span')
 el(label,'strong',d.name);el(label,'small',d.desc)
 pin(row,d)
}
$('#stats').textContent=groups.length+' 个分区 · '+entries.length+' 个入口'
const manage=$('#manage')
$('#backup').onclick=()=>manage.showModal()
$('#close').onclick=()=>manage.close()
$('#clearHistory').onclick=()=>{if(save('recent',[])){refresh();$('#report').textContent='已清空最近使用'}}
const keys=['theme','pins','recent','cookbook','howtocook','prompts','week','focus','best','grocery']
function archive(){
 const data={}
 for(const k of keys){const value=localStorage.getItem('mv-'+k);if(value!==null)data[k]=value}
 return data
}
$('#export').onclick=()=>download(new Blob([JSON.stringify({format:'MariaViVi-1',data:archive()})],{type:'application/json'}),'MariaViVi.json')
$('#restore').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
  if(file.size>8000000)throw Error()
  const {format,data}=JSON.parse(await file.text())
  if(format!=='MariaViVi-1'||!data||Array.isArray(data)||typeof data!=='object')throw Error()
  for(const [k,v] of Object.entries(data)){
   if(!keys.includes(k)||typeof v!=='string')throw Error()
   if(k==='theme'){if(!['light','dark'].includes(v))throw Error();continue}
   const a=JSON.parse(v)
   if(['pins','recent','cookbook','howtocook','grocery'].includes(k)&&(!Array.isArray(a)||a.some(s=>typeof s!=='string')))throw Error()
   if(k==='week'&&(!Array.isArray(a)||a.length!==21||a.some(s=>typeof s!=='string')))throw Error()
   if(k==='prompts'&&(!Array.isArray(a)||a.some(p=>!['name','tag','body'].every(x=>typeof p[x]==='string'))))throw Error()
   if(['focus','best'].includes(k)&&!Number.isSafeInteger(a))throw Error()
  }
  if(!confirm('用备份覆盖当前浏览器的全部站点记录？'))return
  const old=archive()
  function write(values){
   for(const k of keys)localStorage.removeItem('mv-'+k)
   for(const [k,v] of Object.entries(values))localStorage.setItem('mv-'+k,v)
  }
  try{write(data)}catch(err){write(old);throw err}
  location.reload()
 }catch{$('#report').textContent='无法导入，请检查备份格式和浏览器存储空间。'}
}
if(selected&&!selected.href.startsWith('?'))location.replace(selected.href)
else if(selected){
 $('#front').hidden=true;$('#workspace').hidden=false
 document.title=selected.name+' · MariaViVi'
 $('#title').append(icon(selected.id),selected.name)
 pin($('#pin'),selected);recent(selected.id);refresh()
 import('./apps/'+selected.group+'.js').then(m=>m[selected.id]()).catch(err=>{app.textContent='打开失败，请刷新重试。';console.error(err)})
}else{
 const now=new Date(),hour=now.getHours()
 $('#today').textContent=now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})
 $('#hello').textContent=(hour<5?'夜深了':hour<11?'早上好':hour<14?'中午好':hour<18?'下午好':'晚上好')+'，ViVi'
 for(const [id,name,tint,tone] of groups){
  const section=el($('nav'),'section');section.id=id;style(section,tint,tone)
  el(section,'h2',name).append(icon(id))
  for(const d of entries.filter(d=>d.group===id))item(section,d)
 }
 refresh()
 addEventListener('pageshow',refresh)
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
 const search=$('#search input'),matches=$('#matches')
 $('#glass').append(icon('search'))
 addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!manage.open){e.preventDefault();search.focus();search.select()}
 })
 let seq=0
 search.oninput=async()=>{
  const n=++seq,q=search.value.trim().toLowerCase()
  matches.hidden=!q;$('#browse').hidden=!!q;matches.replaceChildren()
  if(!q)return
  for(const d of entries)if((d.name+d.desc+groups.find(g=>g[0]===d.group)[1]).toLowerCase().includes(q))item(matches,d)
  refresh()
  const msg=el(matches,'p','正在搜索食谱…')
  await new Promise(resolve=>setTimeout(resolve,180))
  if(seq!==n)return
  try{
   const {searchFood}=await import('./apps/recipes.js')
   const rows=await searchFood(q)
   if(seq!==n)return
   msg.textContent=rows.length?'相关食谱 · '+rows.length+' 道':matches.querySelector('a')?'':'没有找到匹配的内容'
   let offset=0
   function next(){
    for(const dish of rows.slice(offset,offset+25)){
     const a=el(el(matches,'div',null,'item'),'a')
     a.href=dish.url;a.append(icon('food'),dish.name);el(a,'small',dish.source)
    }
    offset+=25
    if(offset<rows.length){const more=button(matches,'更多食谱',()=>{more.remove();next()})}
   }
   next()
  }catch{msg.textContent='食谱读取失败，请重试'}
 }
 $('#search').onsubmit=e=>{e.preventDefault();matches.querySelector('a')?.click()}
}
