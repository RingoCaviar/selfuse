export function mount(id,{$,all,app,el,button,copy,script,notice,download,signal}){
 function blob(canvas,type='image/png',quality){
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('无法导出')),type,quality))
 }
 function image(){
  app.innerHTML=`<div class="stack panel">
  <label>选择图片，可多选 <input type="file" accept="image/*" multiple></label>
  <div class="row"><label>格式 <select id="format"><option>WebP</option><option>JPEG</option><option>PNG</option></select></label>
  <label>最大宽度 <input id="width" type="number" min="1" max="8192" value="1600"> px</label>
  <label>质量 <input type="range" min="5" max="100" value="84"><output>84%</output></label></div>
  <div class="row"><label>裁剪 <select id="crop"><option value="0">原比例</option><option value="1">正方形</option><option value="1.777778">16∶9</option><option value=".75">3∶4</option><option value=".5625">9∶16</option></select></label>
  <label>水平位置 <input type="range" id="x"></label><label>垂直位置 <input type="range" id="y"></label></div>
  <p>按原图大小或缩小导出，设置应用于全部图片。PNG 无损，动图只保留静态帧。</p>
  <button class="primary" id="process">处理图片</button></div>
  <div id="out" class="stack"></div>`
  const quality=$('input[type=range]'),out=$('#out')
  quality.oninput=()=>$('output').value=quality.value+'%'
  let urls=[]
  signal.addEventListener('abort',()=>urls.forEach(url=>URL.revokeObjectURL(url)))
  $('#process').onclick=async e=>{
   const files=Array.from($('input[type=file]').files)
   if(!files.length)return notice('请先选图片')
   const max=Math.floor(+$('#width').value)
   if(max<1||max>8192)return notice('宽度需在 1 到 8192 之间')
   urls.forEach(u=>URL.revokeObjectURL(u));urls=[];out.replaceChildren()
   const fmt=$('#format').value.toLowerCase(),ratio=+$('#crop').value,x=+$('#x').value/100,y=+$('#y').value/100,q=+quality.value/100
   const run=e.currentTarget;run.disabled=true
   const ready=[]
   for(const f of files){
    const box=el(out,'div',null,'panel stack');el(box,'strong',f.name)
    let im
    try{
     im=await createImageBitmap(f)
     if(signal.aborted)return
     let w=im.width,h=im.height
     if(ratio){w=Math.min(w,h*ratio);h=w/ratio}
     const canvas=document.createElement('canvas'),scale=Math.min(1,max/w,8192/h,Math.sqrt(16000000/(w*h)))
     canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale))
     const c=canvas.getContext('2d')
     if(fmt==='jpeg'){c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)}
     c.imageSmoothingQuality='high'
     c.drawImage(im,(im.width-w)*x,(im.height-h)*y,w,h,0,0,canvas.width,canvas.height)
     const b=await blob(canvas,'image/'+fmt,q)
     if(signal.aborted)return
     const url=URL.createObjectURL(b)
     urls.push(url)
     const thumb=el(box,'img');thumb.src=url;thumb.style='max-height:210px;object-fit:contain'
     el(box,'p',canvas.width+' × '+canvas.height+' px · '+(f.size/1024).toFixed(1)+' → '+(b.size/1024).toFixed(1)+' KB')
     const a=el(box,'a','下载图片');a.href=url;a.download=f.name.replace(/\.[^.]+$/,'')+'-mv.'+b.type.split('/')[1];ready.push(a)
    }catch{el(box,'p','无法读取图片，请换一种格式')}finally{im?.close()}
   }
   if(ready.length>1)out.prepend(button(out,'下载全部（可能需允许多文件下载）',()=>ready.forEach(a=>a.click())))
   run.disabled=false
  }
 }
 async function qr(){
  app.innerHTML=`<div class="split"><div class="stack panel"><h2>生成二维码</h2><textarea aria-label="二维码内容" placeholder="输入文字或网址"></textarea>
  <div class="row"><label>前景色 <input type="color" value="#153c32"></label><select aria-label="纠错等级"><option value="M">标准纠错</option><option value="H">高纠错</option></select></div>
  <button class="primary" id="generate">生成</button><canvas hidden></canvas><button id="png" hidden>保存 PNG</button></div>
  <div><div class="stack panel"><h2>识别图片</h2><input type="file" accept="image/*" aria-label="选择二维码">
  <textarea aria-label="识别结果" placeholder="识别结果，不会自动访问网址" readonly></textarea><button id="copy">复制结果</button></div></div></div>`
  const [input,output]=all('textarea'),canvas=$('canvas')
  $('#generate').onclick=async()=>{
   canvas.hidden=$('#png').hidden=true
   if(!input.value)return notice('先输入文字或网址')
   const color=$('input[type=color]').value
   if(color.slice(1).match(/../g).reduce((n,v,i)=>n+parseInt(v,16)*[.299,.587,.114][i],0)>145)return notice('请使用更深的前景色')
   try{await script('apps/vendor/qrcode.js')}catch(e){return notice(e.message)}
   if(signal.aborted)return
   qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']
   const qr=qrcode(0,$('select').value)
   try{qr.addData(input.value);qr.make()}catch{return notice('内容太长，请缩短')}
   const n=qr.getModuleCount(),s=Math.ceil(700/(n+8))
   canvas.width=canvas.height=s*(n+8)
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle=color
   for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect((c+4)*s,(r+4)*s,s,s)
   canvas.hidden=$('#png').hidden=false
  }
  $('#png').onclick=async()=>download(await blob(canvas),'二维码.png')
  $('#copy').onclick=()=>copy(output.value)
  $('input[type=file]').onchange=async e=>{
   const file=e.target.files[0];if(!file)return
   output.value='识别中…'
   try{
    await script('apps/vendor/jsQR.js')
    const img=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(1,2000/Math.max(img.width,img.height))
    c.width=img.width*s;c.height=img.height*s
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);img.close()
    output.value=jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)?.data||'未发现二维码'
   }catch{output.value='无法识别，请检查图片'}
  }
 }
 function text(){
  app.innerHTML=`<textarea aria-label="原文" rows="9" placeholder="粘贴或输入文本"></textarea><p id="statsText"></p>
  <div class="row" id="actions"></div><div class="row"><input placeholder="查找文字"><input placeholder="替换为"><button id="swap">全部替换</button></div>
  <textarea aria-label="结果" placeholder="处理结果" rows="8"></textarea><div class="row"><button id="use">用结果继续处理</button><button id="copy">复制结果</button></div>`
  const [a,b]=all('textarea')
  const lines=()=>a.value.split(/\r?\n/)
  function stats(){ $('#statsText').textContent=Array.from(a.value).length+' 字符 · '+(a.value?lines().length:0)+' 行 · '+new Blob([a.value]).size+' 字节' }
  a.oninput=stats;stats()
  for(const [name,fn] of Object.entries({'逐行去重':s=>[...new Set(s)],'移除空行':s=>s.filter(v=>v.trim()),'去首尾空白':s=>s.map(x=>x.trim()),'升序':s=>s.sort((x,y)=>x.localeCompare(y,'zh-CN',{numeric:true})),'降序':s=>s.sort((x,y)=>y.localeCompare(x,'zh-CN',{numeric:true}))})){
   button($('#actions'),name,()=>b.value=fn(lines()).join('\n'))
  }
  $('#swap').onclick=()=>{const [x,y]=all('#app input');if(x.value)b.value=a.value.split(x.value).join(y.value);else notice('请输入查找文字')}
  $('#copy').onclick=()=>copy(b.value)
  $('#use').onclick=()=>{a.value=b.value;stats()}
 }
 function draw(){
  app.innerHTML=`<div class="split"><div class="panel stack"><h2>候选名单</h2><textarea aria-label="候选名单" rows="7">火锅\n面条\n米饭\n饺子\n烤肉\n寿司</textarea><p>每行一个，自动去重。转盘数字对应名单顺序。</p>
  <div class="row"><label>人数 / 组数 <input type="number" min="1" value="1"></label><button id="pick">抽取</button><button id="groups">分组</button></div></div>
  <div class="panel stack center"><canvas width="480" height="480" style="width:260px"></canvas><button class="primary" id="spin">转一次</button><pre aria-live="polite"></pre></div></div>`
  const a=$('textarea'),wheel=$('canvas'),c=wheel.getContext('2d'),out=$('pre')
  const names=()=>[...new Set(a.value.split('\n').map(x=>x.trim()).filter(Boolean))]
  const random=n=>Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*n)
  let rotation=0
  function paint(angle=0){
   const arr=names(),n=arr.length,step=2*Math.PI/n
   c.clearRect(0,0,480,480);c.save();c.translate(240,240);c.rotate(angle-Math.PI/2)
   arr.forEach((s,i)=>{
    c.fillStyle=['#166356','#f4bd61','#6484b6','#e27c62','#87bb9c'][i%5]
    c.beginPath();c.moveTo(0,0);c.arc(0,0,215,-step/2,step/2);c.fill()
    if(n<=36){c.fillStyle=i%5===0?'white':'#142622';c.font='bold 24px system-ui';c.fillText(i+1,150,8)}
    c.rotate(step)
   })
   c.restore();c.fillStyle='#b33622';c.beginPath();c.moveTo(220,3);c.lineTo(260,3);c.lineTo(240,50);c.fill()
  }
  a.oninput=()=>{rotation=0;paint();out.textContent=''}
  paint()
  function run(mode){
   const pool=names(),n=pool.length,k=mode==='spin'?1:+$('#app input').value
   if(!Number.isInteger(k)||k<1||k>n)return notice('请输入 1 到 '+n+' 之间的整数')
   if(mode==='spin'){
    const j=random(n),start=performance.now(),end=2*Math.PI*(Math.ceil(rotation/(2*Math.PI))+4-j/n)
    all('#app button,textarea').forEach(x=>x.disabled=true)
    function frame(now){
     if(signal.aborted)return
     const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/1600)
     paint(rotation+(end-rotation)*(1-(1-t)**4))
     if(t<1)return requestAnimationFrame(frame)
     rotation=end;out.textContent=(j+1)+' · '+pool[j];all('#app button,textarea').forEach(x=>x.disabled=false)
    }
    requestAnimationFrame(frame);return
   }
   for(let i=n-1;i>0;i--){let j=random(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
   out.textContent=mode==='pick'?pool.slice(0,k).join('、'):Array.from({length:k},(_,i)=>'第 '+(i+1)+' 组 · '+pool.filter((_,j)=>j%k===i).join('、')).join('\n')
  }
  for(const mode of ['pick','groups','spin'])$('#'+mode).onclick=()=>run(mode)
 }
 return {image,qr,text,draw}[id]()
}
