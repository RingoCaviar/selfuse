// Shared interactions for the three recipe pages. Only fixed SVG markup is inserted.
const kitchen=(()=>{
  function make(parent,tag,cls,text){
    const node=document.createElement(tag)
    node.className=cls
    if(text)node.textContent=text
    parent.append(node)
    return node
  }
  function button(parent,label,fn,cls='k-btn'){
    const b=make(parent,'button',cls,label)
    b.type='button'
    b.onclick=fn
    return b
  }
  function pop(node){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      node.animate([{transform:'scale(.94)'},{transform:'scale(1.06)'},{transform:'none'}],{duration:240})
  }
  function popup(label,mode){
    const box=make(document.body,'dialog','k-box '+mode)
    box.setAttribute('aria-label',label)
    const head=make(box,'div','k-head')
    make(head,'strong','',label)
    button(head,'关闭',()=>box.close(),'k-close')
    const page=make(box,'div','k-page')
    const actions=make(box,'div','k-actions')
    const leave=()=>box.close()
    window.addEventListener('hashchange',leave)
    box.onclose=()=>{
      window.removeEventListener('hashchange',leave)
      box.remove()
    }
    box.onclick=e=>{
      if(e.target!==box)return
      const r=box.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
    }
    return {box,head,page,actions}
  }

  function choose(pool,describe){
    if(!pool.length)return
    const {box,page,actions}=popup('今天吃什么？','k-pick')
    let current,url
    function draw(){
      const options=pool.length>1?pool.filter(d=>d!==current):pool
      current=options[Math.floor(Math.random()*options.length)]
      const info=describe(current)
      url=info.url
      page.replaceChildren()
      const tray=make(page,'div','k-tray')
      tray.append(dishArt(current,'k-dish'))
      tray.insertAdjacentHTML('beforeend',`<svg class="k-lid" viewBox="0 0 180 108" aria-hidden="true" stroke="#244b3c" stroke-width="3" stroke-linejoin="round">
        <circle cx="90" cy="11" r="8" fill="#f8bc57"/>
        <path d="M15 91C20-6 160-6 165 91Z" fill="#a5d7b7"/>
        <path d="M36 68Q42 47 61 40" fill="none" stroke="#fffbea" stroke-width="7" stroke-linecap="round"/>
        <rect x="5" y="90" width="170" height="12" rx="6" fill="#f9e2a7"/>
      </svg>`)
      const infoBox=make(page,'div','k-reveal')
      make(infoBox,'div','k-caption',info.meta)
      make(infoBox,'h2','k-name',current.name)
      if(info.items)make(infoBox,'p','k-items',info.items)
      page.scrollTop=0
    }
    page.setAttribute('aria-live','polite')
    if(pool.length>1)button(actions,'换一道',draw)
    button(actions,'看做法',()=>{box.close();location.hash=url},'k-btn k-main')
    draw()
    box.showModal()
  }

  // Keep phase headings and nested notes with their corresponding instructions.
  function stepsFrom(body){
    const steps=[]
    let title=''
    for(const node of body.children){
      if(node.matches('h3,h4')){title=node.textContent;continue}
      const lines=node.matches('ol,ul')?node.children:[node]
      for(const line of lines)if(line.textContent.trim())steps.push({title,node:line})
    }
    return steps
  }
  function follow(name,steps,start,advance,exit){
    if(!steps.length)return
    const {box,head,page,actions}=popup(name,'k-guide')
    const dish=document.querySelector('article h1 svg')
    if(dish)head.querySelector('strong').prepend(dish.cloneNode(true))
    const meter=document.createElement('div')
    meter.className='k-track'
    const fill=make(meter,'div','k-fill')
    page.before(meter)
    const hint=document.createElement('div')
    hint.className='k-ahead'
    actions.before(hint)
    let i=Math.max(0,Math.min(start,steps.length-1)),release
    const prev=button(actions,'上一步',()=>{if(i>0){i--;show()}})
    const next=button(actions,'下一步',()=>{
      advance(i)
      if(++i===steps.length)box.close()
      else show()
    },'k-btn k-main')
    function show(){
      release?.()
      const {title,node,timer}=steps[i]
      fill.style.width=(i+1)/steps.length*100+'%'
      prev.disabled=i===0
      next.textContent=i===steps.length-1?'完成跟做':'下一步'
      page.replaceChildren()
      const step=make(page,'div','k-turn')
      step.setAttribute('aria-live','polite')
      make(step,'div','k-caption','第 '+(i+1)+' / '+steps.length+' 步')
      if(title)make(step,'h2','k-name',title)
      const text=make(step,'div','k-instruction')
      const clone=node.cloneNode(true)
      if(node.matches('li,.step-desc'))text.append(...clone.childNodes)
      else text.append(clone)
      const upcoming=steps[i+1]
      hint.textContent=upcoming?'接下来 · '+(upcoming.title&&upcoming.title!==title?upcoming.title:upcoming.node.textContent.trim()):'最后一步'
      // Move the live timer, keeping its ID, running interval and controls intact.
      release=null
      if(timer){
        const parent=timer.parentNode
        page.append(timer)
        release=()=>parent.append(timer)
      }
      page.scrollTop=0
    }
    box.addEventListener('close',()=>{release?.();exit(i)})
    box.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        if(e.key==='ArrowLeft')prev.click()
        else if(i<steps.length-1)next.click()
      }
    }
    show()
    box.showModal()
  }

  function setup(article,name,steps){
    const checks=Array.from(article.querySelectorAll('input[type=checkbox]'))
    if(!checks.length&&!steps.length)return
    const key='mv-cook:'+location.pathname+location.hash
    let cursor=0
    try{
      const saved=JSON.parse(sessionStorage.getItem(key))
      if(saved){
        checks.forEach((c,i)=>c.checked=saved.checked.includes(i))
        if(Number.isInteger(saved.cursor)&&saved.cursor<steps.length)cursor=saved.cursor
      }
    }catch{}
    const bar=document.createElement('div')
    bar.className='k-bar'
    article.querySelector('.note').after(bar)
    const prep=make(bar,'div','k-prep')
    const count=make(prep,'span','')
    count.setAttribute('aria-live','polite')
    const fill=make(make(prep,'div','k-track'),'div','k-fill')
    const reset=button(bar,'重置备菜',()=>{checks.forEach(c=>c.checked=false);update()},'k-close')
    const go=button(bar,'',()=>follow(name,steps,cursor,()=>{},i=>{
      cursor=i===steps.length?0:i
      update()
      if(i===steps.length){go.textContent='已完成 · 再做一次';pop(go)}
    }),'k-btn k-main')
    go.hidden=!steps.length
    prep.hidden=!checks.length
    function update(){
      const checked=checks.flatMap((c,i)=>c.checked?[i]:[])
      reset.style.visibility=checked.length?'visible':'hidden'
      reset.hidden=!checks.length
      count.textContent=(checked.length===checks.length?'已备齐 ':'已备 ')+checked.length+' / '+checks.length+' 项'
      if(checks.length)fill.style.width=100*checked.length/checks.length+'%'
      go.textContent=cursor?'继续第 '+(cursor+1)+' 步':'大字跟做'
      try{
        if(cursor||checked.length)sessionStorage.setItem(key,JSON.stringify({checked,cursor}))
        else sessionStorage.removeItem(key)
      }catch{}
    }
    for(const c of checks)c.onchange=()=>{update();if(c.checked)pop(c)}
    update()
  }
  return {choose,stepsFrom,setup,follow,pop}
})()
