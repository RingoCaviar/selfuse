// Original vector ingredients in a 24 x 24 box. Only fixed paths and numbers enter the SVG.
const dishArt = (() => {
  const path=(d,fill='none')=>'<path d="'+d+'" fill="'+fill+'"/>'
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const group=(body,t)=>'<g transform="'+t+'">'+body+'</g>'
  const ink='#50372c', milk='#fff7da', yolk='#ffc341', leaf='#76b951', red='#ef6244'
  const art={
    milk:path('M9 2H15V7L19 12V22H5V12L9 7Z','#fff')+path('M5 13H19V18H5Z','#8bcbe7'),
    cucumber:dot(12,12,10,'#77b253')+dot(12,12,7,'#e1f0a6')+path('M12 8v2m-4 4 2-1m5 1 1 1'),
    cakeRoll:dot(12,12,10,'#edb967')+path('M11 12q-1 3 3 2Q19 9 12 7Q4 7 6 15Q10 23 18 17'),
    ice:path('M5 8L12 2L21 7V16L12 22L5 17Z','#d9f5fc')+path('M5 8L12 13L21 7M12 13V22'),
    onion:path('M12 2C12 8 2 6 3 15C4 24 21 25 21 14Q21 8 12 2Z','#f4e4b5')+path('M12 5Q5 14 10 21M12 5Q19 14 14 21'),
    scallion:path('M5 21L12 8L17 10L9 23Z',milk)+path('M12 10L11 2L16 8L21 3L17 12Z',leaf),
    pea:path('M2 19Q2 5 21 3Q22 18 2 19Z','#71ac40')+dot(8,14,2.4,'#d3ec88')+dot(15,9,2.5,'#d3ec88'),
    noodle:path('M2 7Q7 1 12 7T22 7L21 18Q17 23 12 18T2 18Z','#ffe4a0')+path('M2 11Q7 5 12 11T22 11M2 15Q7 9 12 15T22 15'),
    pumpkin:dot(12,13,10,'#ff9036')+path('M13 3L16 1M11 4Q3 14 11 22M13 4Q21 14 13 22'),
    egg:path('M2 12Q2 5 9 5Q14 0 19 6Q26 14 19 19Q14 24 6 20Q0 18 2 12Z','#fffdf4')+dot(12,12,5,yolk),
    tomato:path('M12 6C-3 0-1 23 12 22C25 23 27 1 12 6Z',red)+path('M4 4L10 5L13 1L15 5L21 5L15 8L16 11L11 8L7 10L9 7Z',leaf),
    leaf:path('M11 22Q1 20 4 12Q-1 5 7 5Q13-3 17 5Q25 4 21 13Q22 20 11 22Z',leaf)+path('M11 22L12 8M11 17L6 12M12 14L17 9'),
    shrimp:path('M5 17C-4 3 15-4 21 8C26 18 12 25 6 19L1 22L2 15ZM6 17Q17 18 14 11Q10 7 5 17Z','#ff915c')+path('M12 10L17 4M15 13L22 12M13 17L16 21')+dot(5,8,1,ink),
    fish:path('M1 12Q8 1 17 10L23 6L22 18L17 14Q8 23 1 12Z','#83bfc3')+path('M9 7Q13 12 9 17')+dot(6,11,1,ink),
    mushroom:path('M9 10L7 22H17L15 10Z',milk)+path('M2 14C-1-1 24-3 22 14Z','#b8774a')+path('M9 6L15 11M9 11L15 6'),
    drum:path('M12 15L8 20Q7 25 4 21Q-1 20 4 17L9 12Z',milk)+path('M7 13Q8 1 16 2Q24 3 22 11Q20 17 12 18Z','#ef993e')+path('M12 8L16 11M15 6L18 8'),
    steak:path('M2 14Q2 1 15 3C27 4 23 14 16 15Q12 17 10 21Q2 24 2 14Z','#b96137')+path('M7 9L12 14M11 6L16 11M15 5L19 9'),
    pork:path('M2 8L15 3L22 8V18L9 22L2 17Z','#cc6941')+path('M2 8L9 12L22 8M2 12L9 16L22 12M9 12V22'),
    tofu:path('M2 7L13 2L22 7V17L11 22L2 17Z',milk)+path('M2 7L11 12L22 7M11 12V22'),
    dumpling:path('M1 16Q3 3 9 5Q14 1 17 6Q22 7 23 16Q13 24 1 16Z',milk)+path('M6 6L9 11M12 4V10M18 7L15 11'),
    chili:path('M2 20Q13 15 13 7Q21 4 21 11Q17 23 2 20Z',red)+path('M11 8L15 3L20 5L22 11L17 8L15 10Z',leaf),
    corn:path('M5 16L8 5Q12-1 18 4Q23 7 17 18L9 22Z',yolk)+path('M9 7L18 11M7 12L16 16M15 4L9 19'),
    potato:path('M4 8C8-2 24 3 21 13C18 25-5 25 4 8Z','#ffc867')+path('M8 12h1m5-5h1m-2 9h1'),
    carrot:path('M2 22L9 7Q17 3 18 14Z','#ff9134')+path('M13 6L15 1L17 5L22 3L19 8L23 10L18 12Z',leaf),
    purple:path('M15 5Q12 11 6 11C-4 13 4 26 13 20Q21 16 20 7Z','#ab78bc')+path('M11 6L18 2L23 10L16 9Z',leaf),
    broccoli:path('M6 12L10 22H15L18 11Z','#acd266')+path('M5 15C-2 12 2 4 7 6C9-1 17 1 17 6C26 6 23 17 17 14Q12 18 5 15Z','#5ba453'),
    ring:dot(12,12,10,'#f7dbab')+[[12,6],[7,10],[17,10],[9,16],[15,16]].map(([x,y])=>dot(x,y,1.6,'#c78a54')).join(''),
    lemon:dot(12,12,10,yolk)+path('M12 3V21M4 8L20 16M4 16L20 8'),
    berry:path('M2 8Q11 1 22 8Q15 24 10 22Q3 17 2 8Z',red)+path('M4 4L10 5L14 1L15 5L19 4L13 9Z',leaf)+path('M8 12h1m6 0h1m-5 4h1'),
    bread:path('M5 21V12C-4 3 13-1 20 5Q25 9 20 13V21Z','#f4b46b')+path('M9 8L7 11M15 8L13 11'),
    cake:path('M2 11L16 4Q22 6 22 12V21H2Z','#ffd69b')+path('M2 11H21M2 16H21')+dot(13,6,3,red),
    bean:path('M4 7Q9-1 19 5C26 11 18 24 8 21Q-1 18 4 7Z','#a86b50')+path('M17 4Q9 6 13 13Q15 18 7 20'),
    rice:path('M2 19Q1 13 8 5Q12-1 17 5Q24 15 22 19Q12 25 2 19Z','white')+path('M8 21V13H16V21Z','#355348')
  }
  const match=[
    [/牛奶|鲜奶|酸奶|豆浆|奶茶/,'milk'],[/面条|拌面|拉面|米粉|粉丝|面$/,'noodle'],
    [/黄瓜/,'cucumber'],[/南瓜/,'pumpkin'],[/豆角|豌豆|四季豆|荷兰豆/,'pea'],
    [/饼干|司康|花卷|手抓饼/,'cakeRoll'],[/洋葱|蒜头/,'onion'],
    [/番茄|西红柿/,'tomato'],[/虾/,'shrimp'],[/蛋糕|提拉米苏|奶冻|蛋挞|布丁/,'cake'],
    [/饺|包子|馄饨|云吞|烧麦/,'dumpling'],[/鸡蛋|煎蛋|蛋花|皮蛋|蒸蛋|茶叶蛋|炒蛋|荷包蛋|蛋羹/,'egg'],
    [/鸡(?!蛋|精|粉|汤精)|鸭|鹅/,'drum'],[/鱼(?!香|露)|鳝|鲤|鲈/,'fish'],[/牛(?!奶|油|油果)|羊|排骨/,'steak'],
    [/猪|肉|肠|火腿|培根/,'pork'],[/茄子/,'purple'],[/豆腐|豆干|白干/,'tofu'],[/莲藕|藕片|藕丁/,'ring'],
    [/西兰花|花菜/,'broccoli'],[/蘑|菇|菌/,'mushroom'],[/土豆|薯|芋/,'potato'],[/胡萝卜|南瓜/,'carrot'],
    [/玉米/,'corn'],[/橙|柠檬|柑|柚/,'lemon'],[/草莓|莓|果酱/,'berry'],[/咖啡|红豆|黑豆|绿豆/,'bean'],
    [/面包|吐司|三明治/,'bread'],[/饭团|米饭|炒饭/,'rice'],[/青菜|生菜|白菜|菠菜|芹菜|包菜|黄瓜|青椒|油麦菜/,'leaf'],
    [/辣|剁椒|小米椒/,'chili'],[/蛋(?!白质)/,'egg'],[/葱/,'scallion']
  ]
  const palette=['#f1b042','#ee8761','#79b7aa','#94b7db','#edaaa1','#a4c485']
  function draw(name,category,ingredients,identity){
    let seed=2166136261
    for(const c of identity)seed=Math.imul(seed^c.codePointAt(0),16777619)>>>0
    const pick=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
    const drink=/drink|饮品/.test(category)&&!/冰粉|醪糟/.test(name)
    const jar=/condiment|配料/.test(category)
    const sweet=category==='dessert'||/蛋糕|面包|蛋挞/.test(name)
    const noodle=/粉丝|拉面|拌面|面条|米粉|面$|意面|炒粉/.test(name)
    const rice=/饭|粥|米糊/.test(name)
    const soup=noodle||rice||/soup|汤|砂锅|炖菜|煮锅/.test(category)||/汤|煲|羹|锅底|冰粉|醪糟/.test(name)
    const found=[]
    for(const text of [name,ingredients.replace(/鸡蛋粉|蛋白质|鸡精|鸡粉|鱼露|鱼香|白砂糖|花生油|鸡汁|猪油|牛油|蚝油|黄油|豆瓣酱|胡椒粉/g,'')]){
      for(const [pattern,id] of match)if(pattern.test(text)&&!found.includes(id))found.push(id)
    }
    const main=found[0]||(sweet?'cake':drink?'ice':jar?'scallion':rice?'rice':'leaf')
    const side=found[1]||(drink?'ice':sweet?'berry':main==='leaf'?'carrot':'leaf')
    const base=palette[pick(6)]
    const broth=/番茄|西红柿|辣|红烧|麻婆/.test(name)?'#ed773c':rice?milk:/茶|咖啡|酱|卤|可乐/.test(name)?'#a7673c':/奶|豆浆|牛乳|水$/.test(name)?'#fff6dd':yolk
    const icon=(id,x,y,k)=>group(art[id],'translate('+x+' '+y+') scale('+k+') rotate('+(pick(41)-20)+' 12 12)')
    let s='<ellipse cx="36" cy="61" rx="26" ry="4" fill="#563927" opacity=".12" stroke="none"/>'
    if(drink||jar){
      s+=jar?path('M23 16H49L55 25V55Q55 61 48 61H24Q17 61 17 55V25Z',broth)+path('M20 9H52V18H20Z',base)
        :path('M36 27L44 6H56')+path('M15 17H57L51 59Q36 63 21 59Z','#fffcf0')+path('M17 26H55L51 59Q36 63 21 59Z',broth)
      s+=path('M22 31V45','none')+icon(main,25,27,1)+icon(side,42,42,.69)
    }else{
      if(soup){
        s+=path('M5 34Q36 16 67 34Q66 48 36 48T5 34Z',broth)
        if(noodle)s+=path('M8 33q5-9 10 0t10 0t10 0t10 0t10 0M45 32L64 7M53 34L69 14')
        else s+=path('M29 21c6-7-6-8 0-15m10 14c6-6-5-7 0-12')
      }else{
        s+='<ellipse cx="36" cy="43" rx="32" ry="17" fill="'+base+'"/><ellipse cx="36" cy="42" rx="28" ry="13" fill="#fff9e9"/>'
      }
      const y=soup?13:20
      s+=icon(side,6+pick(5),y+6,1.01)+icon(found[2]||side,39+pick(4),y+4,1.06)
      s+=icon(main,17+pick(5),y-6,1.38)
      if(soup)s+=path('M24 54H48V61H24Z',base)+path('M5 34Q36 47 67 34Q62 59 36 58Q10 59 5 34Z',base)+path('M15 44Q36 55 57 44')
      else s+=icon(found[2]||main,29+pick(10),34,.87)
    }
    for(const x of [6,63])s+=dot(x+pick(4),8+pick(13),1.4+pick(3)*.45,palette[pick(6)])
    return s
  }
  return (dish,cls)=>{
    const category=dish.group||dish.cat
    const items=dish.ingredients||dish.parts.filter(p=>/配料|原料|成分/.test(p.title)).flatMap(p=>p.rows).join(' ')
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 72 72')
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('class',cls)
    svg.innerHTML='<g stroke="'+ink+'" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+draw(dish.name,category,items,category+'/'+dish.name)+'</g>'
    return svg
  }
})()
