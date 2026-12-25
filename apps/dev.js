export function mount(id,{$,all,app,el,button,copy,notice}){
 function editor(title){
  app.innerHTML='<textarea rows="8" aria-label="输入" spellcheck="false"></textarea><div id="actions" class="row"></div><p role="status" id="message"></p><textarea rows="8" readonly aria-label="输出"></textarea><div class="row"><button id="copy">复制结果</button><button id="reuse">结果转输入</button></div>'
  const [a,b]=all('textarea')
  a.placeholder=title;b.placeholder='处理结果'
  $('#copy').onclick=()=>copy(b.value)
  $('#reuse').onclick=()=>a.value=b.value
  return (name,fn)=>button($('#actions'),name,()=>{
   try{b.value=fn(a.value);$('#message').textContent='处理成功'}
   catch(e){b.value='';$('#message').textContent='处理失败 · '+e.message}
  })
 }
 function json(){
  const action=editor('输入 JSON 对象、数组或值')
  const tree=el(app,'div',null,'panel')
  tree.style.overflowWrap='anywhere';tree.hidden=true
  function branch(parent,k,v,depth){
   if(v===null||typeof v!=='object'){el(parent,'div',k+' · '+JSON.stringify(v));return}
   const box=el(parent,'details');box.style.paddingLeft='12px'
   el(box,'summary',k+' · '+(Array.isArray(v)?'数组':'对象')+' ('+Object.keys(v).length+')')
   box.ontoggle=()=>{if(box.open&&box.childElementCount===1)for(const [key,value] of Object.entries(v))branch(box,key,value,depth+1)}
   box.open=depth<1
  }
  for(const [label,indent] of [['格式化',2],['压缩',0],['树形查看',2],['校验',2]])action(label,s=>{
   tree.hidden=true;tree.replaceChildren()
   const data=JSON.parse(s)
   if(label==='树形查看'){tree.hidden=false;branch(tree,'根节点',data,0);$('#actions').after(tree)}
   return label==='校验'?'JSON 格式正确':JSON.stringify(data,null,indent)
  })
  el(app,'p','使用浏览器原生 JSON 解析。超长整数请用字符串保存，避免精度损失。')
 }
 function codec(){
  const action=editor('支持中文和表情符号')
  action('Base64 编码',s=>btoa(Array.from(new TextEncoder().encode(s),x=>String.fromCharCode(x)).join('')))
  action('Base64 解码',s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))))
  action('URL 编码',encodeURIComponent);action('URL 解码',decodeURIComponent)
  action('Unicode 编码',s=>s.split('').map(c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')).join(''))
  action('Unicode 解码',s=>s.replace(/\\u([0-9a-f]{4})/gi,(_,code)=>String.fromCharCode(parseInt(code,16))))
 }
 function time(){
  app.innerHTML=`<div class="panel stack"><h2>Unix 时间戳</h2>
  <div class="row"><input aria-label="时间戳" id="unix"><select id="unit" aria-label="单位"><option value="1">毫秒</option><option value="1000">秒</option></select><button id="now">现在</button></div>
  <div class="row"><label>时区 <select id="zone"></select></label></div>
  <label>日期时间 <input type="datetime-local" id="date" step=".001"></label>
  <div class="row"><button id="toDate">时间戳 → 日期</button><button id="toUnix">日期 → 时间戳</button></div>
  <pre id="result"></pre><button id="copy">复制结果</button></div>`
  const zone=$('#zone'),unix=$('#unix'),date=$('#date'),unit=$('#unit')
  const local=Intl.DateTimeFormat().resolvedOptions().timeZone
  for(const z of new Set([local,'Asia/Shanghai','UTC','Asia/Tokyo','America/New_York','Europe/London',...Intl.supportedValuesOf('timeZone')]))zone.add(new Option(z,z))
  function wall(ms){
   const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:zone.value,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(ms)
   const p=Object.fromEntries(parts.map(x=>[x.type,x.value]))
   return p.year.padStart(4,'0')+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute+':'+p.second+'.'+new Date(ms).toISOString().slice(20,23)
  }
  let instant
  function show(ms){
   if(!Number.isFinite(ms)||Math.abs(ms)>8.64e15||new Date(ms).getUTCFullYear()<1||new Date(ms).getUTCFullYear()>9999)return notice('时间无效')
   instant=ms;unix.value=ms/unit.value;date.value=wall(ms)
   $('#result').textContent=zone.value+'  '+wall(ms).replace('T',' ')+'\nUTC  '+new Date(ms).toISOString()+'\n'+ms+' 毫秒 · '+ms/1000+' 秒'
  }
  $('#toDate').onclick=()=>unix.value.trim()?show(+unix.value*unit.value):notice('请输入时间戳')
  $('#now').onclick=()=>show(Date.now())
  $('#toUnix').onclick=()=>{
   if(!date.value)return notice('请选择日期')
   const target=Date.parse(date.value+'Z')
   let ms=target
   for(let i=0;i<4;i++)ms+=target-Date.parse(wall(ms)+'Z')
   if(Date.parse(wall(ms)+'Z')!==target)return notice('该时区不存在这个时间')
   show(ms)
  }
  zone.onchange=unit.onchange=()=>show(instant)
  $('#copy').onclick=()=>copy($('#result').textContent)
  show(Date.now())
 }
 function diff(){
  app.innerHTML='<div class="split"><label>原文<textarea rows="10" spellcheck="false"></textarea></label><label>新版<textarea rows="10" spellcheck="false"></textarea></label></div><div class="row"><button class="primary" id="compare">逐行比较</button><label><input type="checkbox"> 忽略首尾空格</label></div><p></p><pre class="panel"></pre>'
  $('#compare').onclick=()=>{
   const [a,b]=all('textarea').map(x=>x.value?x.value.split('\n'):[])
   const n=a.length,m=b.length,w=m+1,trim=$('#app input').checked
   if(n+m>15000||(n+1)*w>8000000)return notice('内容过长，请分段比较')
   const normalize=s=>trim?s.trim():s,A=a.map(normalize),B=b.map(normalize)
   const table=new Uint16Array((n+1)*w)
   for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--){
    const k=i*w+j
    table[k]=A[i]===B[j]?table[k+w+1]+1:Math.max(table[k+1],table[k+w])
   }
   const out=$('#app pre');out.replaceChildren()
   let i=0,j=0
   while(i<n||j<m){
    const k=i*w+j,same=i<n&&j<m&&A[i]===B[j],remove=!same&&(j===m||i<n&&table[k+w]>=table[k+1])
    const row=el(out,'div',(same?'  ':remove?'− ':'+ ')+(remove?a[i]:b[j]))
    if(!same){row.style.background=remove?'#eb524529':'#28ac6b33';row.style.color=remove?'var(--hot)':'var(--accent)'}
    if(same||remove)i++
    if(!remove)j++
   }
   $('#app p').textContent='新增 '+(m-table[0])+' 行 · 删除 '+(n-table[0])+' 行 · 相同 '+table[0]+' 行'
  }
 }
 return {json,codec,time,diff}[id]()
}
