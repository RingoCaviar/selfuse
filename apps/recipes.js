import {script} from './common.js'
let catalog
const normalize=s=>s.toLowerCase().replaceAll('西红柿','番茄').replaceAll('马铃薯','土豆')
export async function searchFood(query=''){
 if(!catalog){
  await Promise.all([script('food/howtocook/catalog.js'),script('food/laoxiangji/menu.js')])
  catalog=[
   ...dishes.map(d=>({name:d.name,url:'food/howtocook/#'+d.id,source:'做饭指南',cat:groups[d.group],
    items:d.ingredients.replace(/[（(][^）)]*[）)]/g,'').split(/\s+/).filter(Boolean),
    meal:['vegetable_dish','meat_dish','aquatic','staple','soup','breakfast'].includes(d.group)})),
   ...recipes.map(d=>({name:d.name,url:'food/laoxiangji/#'+encodeURIComponent(d.cat+'/'+d.name),source:'老乡鸡',cat:d.cat,
    items:d.parts.filter(p=>/配料|原料|品类|已知成分/.test(p.title)).flatMap(p=>p.rows),meal:d.steps&&!/饮料|酱料|调料/.test(d.cat)}))
  ]
  for(const d of catalog)d.index=normalize([d.name,d.cat,d.source,...d.items].join(' '))
 }
 const words=normalize(query).split(/[\s、,，]+/).filter(Boolean)
 return catalog.filter(d=>words.every(w=>d.index.includes(w)))
 .sort((a,b)=>Number(b.name.includes(query))-Number(a.name.includes(query)))
}
