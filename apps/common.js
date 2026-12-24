export const $=s=>document.querySelector(s)
export const all=s=>[...document.querySelectorAll(s)]
export const app=$('#app')
export function el(parent,tag,text,cls){
 const e=document.createElement(tag)
 if(text!=null)e.textContent=text
 if(cls)e.className=cls
 parent.append(e)
 return e
}
export function button(parent,label,fn,cls){
 const b=el(parent,'button',label,cls)
 b.type='button'
 b.onclick=fn
 return b
}
export function read(key,fallback=[]){
 try{return JSON.parse(localStorage.getItem('mv-'+key))??fallback}catch{return fallback}
}
export function save(key,value){
 try{localStorage.setItem('mv-'+key,JSON.stringify(value));return true}
 catch{notice('浏览器存储不可用或空间不足');return false}
}
let timeout
export function notice(message){
 $('#notice').textContent=message
 clearTimeout(timeout)
 timeout=setTimeout(()=>$('#notice').textContent='',3500)
}
export function download(data,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(data)
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export async function copy(text){
 try{await navigator.clipboard.writeText(text);notice('已复制')}
 catch{notice('浏览器未允许复制，请选中文字后手动复制')}
}
const loaded=new Map()
export function script(src){
 if(!loaded.has(src))loaded.set(src,new Promise((ok,fail)=>{
  const s=document.createElement('script')
  s.onload=()=>ok()
  s.onerror=()=>{loaded.delete(src);fail(Error('资源加载失败，请刷新重试'))}
  s.src=src
  document.head.append(s)
 }))
 return loaded.get(src)
}
export const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
