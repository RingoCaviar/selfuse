const fs = require('node:fs')
const path = require('node:path')
const {spawn} = require('node:child_process')
const {createInterface} = require('node:readline')
const {createHash} = require('node:crypto')
const home = path.join(process.env.LOCALAPPDATA,'MariaViVi','preview')
const {chromium} = require(path.join(home,'node_modules','playwright-core'))
const root = path.resolve(__dirname,'..')
const origin = 'https://mariavivi.invalid'
const types = {html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',json:'application/json',woff2:'font/woff2',ico:'image/x-icon'}
types.mp3='audio/mpeg'
function snapshot(){
  const files=new Map(), hash=createHash('sha256')
  function visit(dir){
    for(const item of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
      if(item.isSymbolicLink() || item.name.startsWith('.') || ['local-review','node_modules'].includes(item.name))continue
      const relative=dir+item.name
      if(item.isDirectory()){visit(relative+'/');continue}
      const ext=path.extname(relative).slice(1).toLowerCase()
      if(!item.isFile() || !Object.hasOwn(types,ext))continue
      const body=fs.readFileSync(path.join(root,relative))
      hash.update(JSON.stringify([relative,body.length])).update(body)
      files.set('/'+relative,{body,contentType:types[ext]})
    }
  }
  visit('')
  return {files,id:hash.digest('hex')}
}
async function run(){
  const test=process.argv.includes('--test')
  let current=snapshot()
  const browser=await chromium.launch({channel:'chrome',headless:test,chromiumSandbox:true})
  try{
    const ctx=await browser.newContext({viewport:null,serviceWorkers:'block'})
    await ctx.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin!==origin){
        const request=route.request()
        const source=url.href.startsWith('https://github.com/Anduin2017/HowToCook') ||
          url.href.startsWith('https://github.com/Gar-b-age/CookLikeHOC') ||
          ['https://yihaius.com','https://thewoksoflife.com','https://www.asiancookingmom.com'].includes(url.origin)
        if(source && request.isNavigationRequest() && request.method()==='GET')return route.continue()
        if(url.protocol==='https:' && url.hostname.endsWith('.githubassets.com') && request.method()==='GET')return route.continue()
        return route.abort()
      }
      let key
      try{key=decodeURIComponent(url.pathname)}catch{return route.abort()}
      if(['/fanqietang','/fanqietang/','/fanqietang/index.html'].includes(key)){
        return route.fulfill({contentType:'text/html',body:"<script>location.replace('/food/fanqietang/'+location.search+location.hash)</script>"})
      }
      if(key.endsWith('/'))key+='index.html'
      const asset=current.files.get(key)
      return route.fulfill(asset||{status:404,body:'Not found'})
    })
    const page=await ctx.newPage()
    page.setDefaultTimeout(6000)
    const pages=[...current.files.keys()].filter(x=>x.endsWith('/index.html')).map(x=>x.slice(0,-10)).sort()
    await page.goto(origin+'/')
    if(test){
      await require('./check-hub.cjs')(page,origin)
      await page.click('a[href="food/fanqietang/"]')
      await page.click('.mv-home')
      if(page.url()!==origin+'/')throw Error('home')
      await page.goto(origin+'/fanqietang/')
      await page.waitForURL(origin+'/food/fanqietang/')
      await page.setViewportSize({width:375,height:820})
      await page.click('#btnPlus')
      for(const mode of ['fresh','pack']){
        await page.click('[data-base='+mode+']')
        for(const flavor of ['sweet','sour','balanced']){
          await page.click('[data-flavor='+flavor+']')
          const list=await page.innerText('#listSoup')
          if(!list.includes('1500')||!list.includes(mode==='pack'?'300 g':'无盐鸡高汤'))throw Error(list)
          if(await page.innerText('#tt-step-boil')!==(mode==='pack'?'05:00':'15:00'))throw Error('timer')
        }
      }
      await require('./check-food.cjs')(page,origin)
      if(process.argv.includes('--sources')){
        await page.goto(origin+'/food/laoxiangji/')
        const [source]=await Promise.all([ctx.waitForEvent('page'),page.click('footer a')])
        await source.waitForLoadState('domcontentloaded')
        console.log(await source.title())
        if(!(await source.title()).includes('CookLikeHOC'))throw Error('source')
      }
      for(const key of pages){
        await page.goto(origin+key)
        console.log(key,await page.title())
        if(key==='/food/laoxiangji/' && await page.locator('.entry').count()!==340)throw Error('menu')
        if(key==='/food/howtocook/'){
          if(await page.evaluate(()=>dishes.length)!==374)throw Error('HowToCook catalog')
          await page.fill('input[type=search]','番茄 牛腩')
          await page.locator('.dish').first().click()
          await page.waitForSelector('article .checks input')
        }
        if(key==='/calculator/' && !await page.evaluate(()=>Object.keys(Chart.instances).length===2))throw Error('chart')
      }
      for(const name of ['/local-review/start.cmd','/local-review/panel.ps1','/AGENTS.md','/.git/config']){
        if((await page.goto(origin+name)).status()!==404)throw Error(name)
      }
      return
    }
    const folder=path.join(home,createHash('sha256').update(root).digest('hex').slice(0,12))
    fs.mkdirSync(folder,{recursive:true})
    const state=path.join(folder,'session-'+process.pid+'.json')
    const log=path.join(folder,'reviews.jsonl')
    function update(message){
      fs.writeFileSync(state,JSON.stringify({pages,message,log,id:current.id.slice(0,10)}))
    }
    update('本地预览已就绪')
    const ui=spawn('pwsh.exe',['-NoProfile','-STA','-File',path.join(__dirname,'panel.ps1'),state],{stdio:['ignore','pipe','inherit']})
    page.on('close',()=>{if(ui.exitCode===null)ui.kill()})
    console.log('READY')
    for await(const line of createInterface({input:ui.stdout})){
      try{
        const {action,route,note}=JSON.parse(line)
        if(['pass','revise'].includes(action)){
          if(current.id!==snapshot().id){update('文件有变动，请先刷新再审核');continue}
          fs.appendFileSync(log,JSON.stringify({date:new Date(),snapshot:current.id,page:page.url().slice(origin.length),action,note})+'\n')
          update(action==='pass'?'已记录通过，未发布':'已记录需修改，未发布')
          continue
        }
        if(action==='open' && pages.includes(route))await page.goto(origin+route)
        if(action==='refresh'){current=snapshot();await page.reload()}
        if(action==='mobile')await page.setViewportSize({width:390,height:844})
        if(action==='desktop')await page.setViewportSize({width:1280,height:800})
        await page.bringToFront()
        update('预览中 '+page.url().slice(origin.length).split('#')[0])
      }catch(e){console.error(e.message);update('操作失败，请检查预览窗口')}
    }
    fs.rmSync(state,{force:true})
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
