export function mount(id,{app,el,button,pick,save,read,signal}){
 const range=n=>Array.from({length:n},(_,i)=>i)
 function shuffle(a){
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 function game(n,hint,restart){
  const bar=el(app,'div',null,'row')
  button(bar,'新一局',restart)
  const status=el(app,'h2')
  status.setAttribute('aria-live','polite')
  const board=el(app,'div',null,'board')
  board.style.gridTemplateColumns='repeat('+n+',1fr)'
  const controls=el(app,'div',null,'row')
  el(app,'small',hint)
  return {bar,status,board,controls}
 }
 function merge(){
  const {status,board,controls}=game(5,'滑动、方向键或下方按钮移动。相同数字合成下一级，每次移动长出一颗新芽，试试升到 10 级。',reset)
  board.classList.add('sprout')
  let values,score,best=read('best',0)
  const tiles=range(25).map(()=>el(board,'div'))
  function grow(){values[pick(range(25).filter(i=>!values[i]))]=Math.random()<.88?1:2}
  function reset(){values=Array(25).fill(0);score=0;grow();grow();grow();paint()}
  function paint(){
   if(score>best)save('best',best=score)
   const stuck=values.every((v,i)=>v&&v!==values[i+5]&&(i%5===4||v!==values[i+1]))
   status.textContent=(stuck?'本局结束 · ':Math.max(...values)>=10?'十级达成 · ':'')+'积分 '+score+' · 最佳 '+best
   values.forEach((v,i)=>{
    tiles[i].textContent=v||''
    tiles[i].style.background=v?'hsl('+((156-v*15+360)%360)+' 58% '+Math.max(60,93-v*4)+'%)':''
   })
  }
  function move(dir){
   const before=values.join()
   for(let k=0;k<5;k++){
    const ids=range(5).map(j=>dir%2?k+j*5:k*5+j)
    if(dir>=2)ids.reverse()
    const line=ids.map(i=>values[i]).filter(Boolean),out=[]
    for(let i=0;i<line.length;i++){
     let value=line[i]
     if(value===line[i+1]){i++;value++;score+=value}
     out.push(value)
    }
    ids.forEach((id,j)=>values[id]=out[j]||0)
   }
   if(values.join()!==before){grow();paint()}
  }
  ;['←','↑','→','↓'].forEach((s,i)=>button(controls,s,()=>move(i)))
  window.addEventListener('keydown',e=>{
   const dir=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
   if(dir>=0&&!document.querySelector('dialog[open]')){e.preventDefault();move(dir)}
  },{signal})
  let start
  board.style.touchAction='none'
  board.onpointerdown=e=>{start=e;board.setPointerCapture(e.pointerId)}
  board.onpointerup=e=>{
   if(!start)return
   const x=e.clientX-start.clientX,y=e.clientY-start.clientY
   if(Math.max(Math.abs(x),Math.abs(y))>15)move(Math.abs(x)>Math.abs(y)?x<0?0:2:y<0?1:3)
   start=null
  }
  reset()
 }
 function mines(){
  const {status,board,bar}=game(9,'首格及周围安全。右键插旗，手机可切换插旗模式。',reset)
  let bombs,flags,open,ended,mark
  const toggle=button(bar,'插旗模式',()=>toggle.setAttribute('aria-pressed',mark=!mark))
  const ids=range(81)
  const cells=ids.map(i=>{
   const b=button(board,'',()=>play(i,mark))
   b.oncontextmenu=e=>{e.preventDefault();play(i,true)}
   return b
  })
  const near=i=>ids.filter(j=>j!==i&&Math.abs(i%9-j%9)<=1&&Math.abs(Math.floor(i/9)-Math.floor(j/9))<=1)
  function reset(){
   bombs=null;flags=new Set();open=new Set();ended=mark=false
   toggle.setAttribute('aria-pressed',false)
   for(const b of cells){b.textContent='';b.className='';b.setAttribute('aria-label','未翻开')}
   paint()
  }
  function paint(){status.textContent='地雷 10 · 已标记 '+flags.size+' · 剩余安全格 '+(71-open.size)}
  function play(i,flag){
   if(ended||open.has(i))return
   if(flag){
    if(flags.has(i))flags.delete(i);else flags.add(i)
    cells[i].textContent=flags.has(i)?'⚑':''
    cells[i].setAttribute('aria-label',flags.has(i)?'已标记':'未翻开')
    return paint()
   }
   if(flags.has(i))return
   if(!bombs)bombs=new Set(shuffle(ids.filter(j=>j!==i&&!near(i).includes(j))).slice(0,10))
   if(bombs.has(i)){
    for(const j of bombs){cells[j].textContent='✹';cells[j].className='wrong';cells[j].removeAttribute('aria-label')}
    status.textContent='踩到地雷了';ended=true;return
   }
   function reveal(j){
    if(open.has(j)||flags.has(j))return
    open.add(j)
    const around=near(j),count=around.filter(x=>bombs.has(x)).length
    cells[j].className='opened';cells[j].textContent=count||''
    cells[j].setAttribute('aria-label','周围地雷 '+count)
    if(!count)around.forEach(reveal)
   }
   reveal(i);paint()
   if(open.size===71){ended=true;status.textContent='成功排雷！'}
  }
  reset()
 }

 // Count up to two solutions, branching on the most constrained empty cell.
 const peers=range(81).map(i=>range(81).filter(j=>i%9===j%9||Math.floor(i/9)===Math.floor(j/9)||
  (Math.floor(i/27)===Math.floor(j/27)&&Math.floor(i%9/3)===Math.floor(j%9/3))))
 const digits=range(9).map(i=>i+1)
 function solutions(grid){
  let options,index
  for(let i=0;i<81;i++)if(!grid[i]){
   const used=new Set(peers[i].map(j=>grid[j]))
   const possible=digits.filter(n=>!used.has(n))
   if(!possible.length)return 0
   if(!options||possible.length<options.length){options=possible;index=i}
  }
  if(!options)return 1
  let count=0
  for(const v of options){
   grid[index]=v
   count+=solutions(grid)
   grid[index]=0
   if(count>=2)break
  }
  return count
 }
 function sudoku(){
  const {bar,board,controls,status}=game(9,'每行、每列、每个九宫格都要填入 1 到 9，不能重复。选中空格后点数字或使用键盘。',reset)
  board.classList.add('sudoku')
  const difficulty=el(bar,'select')
  for(const [n,title] of [[34,'简单'],[43,'中等'],[51,'困难']])difficulty.add(new Option(title,n))
  difficulty.onchange=reset
  let answer,grid,fixed,active
  const cells=range(81).map(i=>button(board,'',()=>{if(!fixed[i]){active=i;paint()}}))
  function reset(){
   const order=()=>shuffle(range(3)).flatMap(k=>shuffle(range(3)).map(x=>k*3+x))
   const nums=shuffle([...digits]),rows=order(),cols=order()
   answer=rows.flatMap(r=>cols.map(c=>nums[(r*3+Math.floor(r/3)+c)%9]))
   grid=answer.slice()
   let left=+difficulty.value
   for(const i of shuffle(range(81))){
    grid[i]=0
    if(solutions(grid)!==1)grid[i]=answer[i]
    else if(!--left)break
   }
   fixed=grid.slice();active=grid.indexOf(0);paint()
  }
  function paint(){
   let errors=0
   cells.forEach((b,i)=>{
    b.textContent=grid[i]||''
    const wrong=grid[i]&&peers[i].some(j=>j!==i&&grid[i]===grid[j])
    if(wrong)errors++
    b.className=(fixed[i]?'given ':'')+(wrong?'wrong ':'')+(i===active?'selected':'')
    b.setAttribute('aria-label','第'+(Math.floor(i/9)+1)+'行第'+(i%9+1)+'列 '+(grid[i]||'空'))
   })
   const left=grid.filter(v=>!v).length
   status.textContent=errors?'有重复的数字':left?'还剩 '+left+' 格':'全部正确！'
  }
  function enter(v){grid[active]=v;paint()}
  digits.forEach(n=>button(controls,n,()=>enter(n)))
  button(bar,'擦除',()=>enter(0))
  button(bar,'提示',()=>enter(answer[active]))
  window.addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||e.target===difficulty)return
   if(/^[1-9]$/.test(e.key))enter(+e.key)
   if(['Backspace','Delete','0'].includes(e.key))enter(0)
  },{signal})
  reset()
 }
 function gomoku(){
  const {bar,board,status}=game(15,'黑棋先手，横、竖或斜向连成五子即可获胜。红圈标出最后一步。',reset)
  board.classList.add('go')
  const mode=el(bar,'select')
  mode.add(new Option('人机对弈','bot'));mode.add(new Option('双人对战','pair'))
  mode.onchange=reset
  const ids=range(225),moves=[]
  let ended=false
  const cells=ids.map(i=>button(board,'',()=>{
   if(ended||state[i])return
   put(i)
   if(!ended&&mode.value==='bot')put(bot())
  }))
  const state=Array(225).fill(0)
  function reset(){state.fill(0);moves.length=0;ended=false;paint()}
  function paint(){
   cells.forEach((b,i)=>{
    b.className=['','black','white'][state[i]]+(moves.at(-1)===i?' last':'')
    b.setAttribute('aria-label',(Math.floor(i/15)+1)+'行'+(i%15+1)+'列 '+['空','黑','白'][state[i]])
   })
   status.textContent=moves.length%2?'白棋落子':'黑棋落子'
  }
  function score(i,side){
   let sum=0
   for(const [dx,dy] of [[0,1],[1,0],[1,1],[1,-1]]){
    let n=1,free=0
    for(const sign of [-1,1]){
     let x=i%15,y=Math.floor(i/15)
     while(true){
      x+=dx*sign;y+=dy*sign
      if(x<0||x>=15||y<0||y>=15)break
      const v=state[y*15+x]
      if(v!==side){if(!v)free++;break}
      n++
     }
    }
    if(n>=5)return 1e7
    sum+=free===2?10**n:free*10**(n-1)
   }
   return sum
  }
  function bot(){
   let best=-1,at
   for(const i of ids)if(!state[i]){
    const value=score(i,2)*1.1+score(i,1)+1/(1+Math.hypot(i%15-7,Math.floor(i/15)-7))
    if(value>best){best=value;at=i}
   }
   return at
  }
  function put(i){
   const side=1+moves.length%2
   state[i]=side;moves.push(i);paint()
   if(score(i,side)>=1e7){ended=true;status.textContent=side===1?'黑棋获胜':'白棋获胜'}
   else if(moves.length===225){ended=true;status.textContent='平局'}
  }
  button(bar,'悔棋',()=>{
   if(!moves.length)return
   if(mode.value==='bot'&&moves.length%2===0)state[moves.pop()]=0
   state[moves.pop()]=0;ended=false;paint()
  })
  reset()
 }
 return {merge,mines,sudoku,gomoku}[id]()
}
