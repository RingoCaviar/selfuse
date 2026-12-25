export function mount(id,{app,$,el,button,copy,read,save,notice}){
 function token(){
  app.innerHTML=`<div class="stack panel"><textarea aria-label="输入文本" placeholder="粘贴要发给模型的内容"></textarea>
  <div class="row"><label>百万输入价格 <input type="number" min="0" step="any" value="1"></label>
  <label>百万输出价格 <input type="number" min="0" step="any" value="4"></label>
  <label>预计输出 Token <input type="number" min="0" value="0"></label></div>
  <h2 aria-live="polite"></h2><small>按每个中文字符约 1 个 Token、每 4 个 ASCII 字符约 1 个 Token 粗估。金额单位与输入价格一致，实际用量以模型计费为准。</small>
  <a class="back" href="calculator/">打开 API 费用计算器 →</a></div>`
  app.oninput=()=>{
   let ascii=0,other=0
   for(const c of $('#app textarea').value)c.charCodeAt(0)<128?ascii++:other++
   const count=other+Math.ceil(ascii/4)
   const [a,b,out]=Array.from(app.querySelectorAll('input'),e=>Math.max(0,+e.value))
   $('#app h2').textContent='输入约 '+count+' Token · 总费用约 '+((count*a+b*out)/1e6).toFixed(6)
  }
  app.oninput()
 }
 function prompts(){
  app.innerHTML=`<form class="stack panel"><div class="split"><input required placeholder="标题" maxlength="100"><input placeholder="标签，如 翻译、代码"></div>
  <textarea required placeholder="输入提示词"></textarea><div class="row"><button class="primary">保存提示词</button><button type="reset">清空</button></div></form>
  <input type="search" placeholder="搜索标题、标签或内容"><div class="stack" id="collection"></div>`
  const rows=read('prompts'),form=$('#app form'),[name,tag,body]=form.elements,query=$('#app input[type=search]')
  let editing
  form.onreset=()=>{editing=null;form.querySelector('button').textContent='保存提示词'}
  form.onsubmit=e=>{
   e.preventDefault()
   if(!name.value.trim()||!body.value.trim())return notice('请填写标题和提示词')
   const entry={name:name.value.trim(),tag:tag.value.trim(),body:body.value}
   if(editing)Object.assign(editing,entry)
   else rows.unshift(entry)
   save('prompts',rows);form.reset();query.value='';render()
  }
  function render(){
   const list=$('#collection')
   list.replaceChildren()
   for(const p of rows){
    if(![p.name,p.tag,p.body].join(' ').toLowerCase().includes(query.value.toLowerCase()))continue
    const box=el(list,'section',null,'panel stack')
    el(box,'h2',p.name)
    if(p.tag)button(el(box,'div'),p.tag,()=>{query.value=p.tag;render()})
    el(box,'div',p.body).style.whiteSpace='pre-wrap'
    const actions=el(box,'div',null,'row')
    button(actions,'复制',()=>copy(p.body),'primary')
    button(actions,'编辑',()=>{editing=p;name.value=p.name;tag.value=p.tag;body.value=p.body;form.querySelector('button').textContent='保存修改';name.focus()})
    button(actions,'删除',()=>{
     if(!confirm('删除「'+p.name+'」？'))return
     if(editing===p)form.reset()
     rows.splice(rows.indexOf(p),1);save('prompts',rows);render()
    })
   }
   if(!list.children.length)el(list,'p',rows.length?'没有匹配的提示词':'保存后可在本机查看，换设备前请导出备份。')
  }
  query.oninput=render;render()
 }
 return {token,prompts}[id]()
}
